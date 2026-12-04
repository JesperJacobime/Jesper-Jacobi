/**
 * ============================================================================
 *  JESPER JACOBI — PHOTO-TO-3D SCANNER ALGORITHM (v1.0)
 *  100% browser-baseret 3D-scanning (MediaPipe WASM + Canvas UV/Depth Engine)
 * ============================================================================
 */

import * as THREE from "three";
import {
  FaceLandmarker,
  PoseLandmarker,
  FilesetResolver,
  type NormalizedLandmark,
} from "@mediapipe/tasks-vision";
import { AvatarEngine, type AvatarProportions } from "./AvatarEngine";

import faceAsset from "@/assets/scanner/face.task.asset.json";
import poseAsset from "@/assets/scanner/pose.task.asset.json";

export interface ScanResult {
  faceTexture: THREE.CanvasTexture;
  bumpTexture: THREE.CanvasTexture;
  proportions: Partial<AvatarProportions>;
  faceLandmarksCount: number;
  bodyDetected: boolean;
}

export class PhotoTo3DScanner {
  private faceLandmarker: FaceLandmarker | null = null;
  private poseLandmarker: PoseLandmarker | null = null;
  private isReady = false;

  /** Indlæser de lokale WASM-modeller én gang i browseren */
  public async init(): Promise<void> {
    if (this.isReady) return;

    const vision = await FilesetResolver.forVisionTasks(
      "/mediapipe"
    );

    this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          faceAsset.url,
        delegate: "CPU",
      },
      runningMode: "IMAGE",
      numFaces: 1,
    });

    this.poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          poseAsset.url,
        delegate: "CPU",
      },
      runningMode: "IMAGE",
      numPoses: 1,
    });

    this.isReady = true;
  }

  /** Hovedfunktion: tager et uploadet billede og returnerer 3D-tekstur, dybdekort og kropsmål */
  public async scanImage(file: File): Promise<ScanResult> {
    await this.init();
    if (!this.faceLandmarker || !this.poseLandmarker) {
      throw new Error("[PhotoTo3DScanner] Scanneren er ikke initialiseret.");
    }

    const img = await this.fileToImage(file);

    // 1. Scan 478 3D-ansigtspunkter
    const faceRes = this.faceLandmarker.detect(img);
    const faceLandmarks = faceRes.faceLandmarks?.[0];
    if (!faceLandmarks || faceLandmarks.length === 0) {
      throw new Error("Intet ansigt fundet på billedet. Brug et tydeligt billede forfra.");
    }

    // 2. Scan 33 kropspunkter (valgfrit — virker bedst på helkrops-/overkropsbilleder)
    const poseRes = this.poseLandmarker.detect(img);
    const poseLandmarks = poseRes.landmarks?.[0];

    // 3. Aflæs præcis hudtone fra kinder
    const skinColor = this.sampleSkinColor(img, faceLandmarks);

    // 4. Beregn kropsproportioner hvis kroppen er synlig
    const proportions: Partial<AvatarProportions> = { skinColor };
    let bodyDetected = false;

    if (poseLandmarks && poseLandmarks.length >= 25) {
      const leftShoulder = poseLandmarks[11];
      const rightShoulder = poseLandmarks[12];
      const leftHip = poseLandmarks[23];
      const rightHip = poseLandmarks[24];

      if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) throw new Error("Incomplete body landmarks.");
      const shoulderWidth = Math.hypot(
        leftShoulder.x - rightShoulder.x,
        leftShoulder.y - rightShoulder.y
      );
      const hipWidth = Math.hypot(leftHip.x - rightHip.x, leftHip.y - rightHip.y);

      if (hipWidth > 0.02) {
        const ratio = shoulderWidth / hipWidth;
        proportions.shoulders = THREE.MathUtils.clamp(0.85 + (ratio - 1.0) * 0.45, 0.9, 1.22);
        bodyDetected = true;
      }
    }

    // 5. Generér sømløs UV-ansigtstekstur + 3D-dybdekort (Bump Map)
    const { faceTexture, bumpTexture } = this.buildUVAndDepthMaps(
      img,
      faceLandmarks,
      skinColor
    );

    return {
      faceTexture,
      bumpTexture,
      proportions,
      faceLandmarksCount: faceLandmarks.length,
      bodyDetected,
    };
  }

  /** Scanner billedet og opdaterer AvatarEngine direkte med ét kald */
  public async scanAndApplyToAvatar(file: File, engine: AvatarEngine): Promise<ScanResult> {
    const result = await this.scanImage(file);
    engine.applyProportions(result.proportions);
    engine.applyFaceTexture(result.faceTexture, result.bumpTexture);
    return result;
  }

  /** Aflæser gennemsnitlig hudfarve fra kind-punkterne */
  private sampleSkinColor(img: HTMLImageElement, landmarks: NormalizedLandmark[]): string {
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is unavailable.");
    ctx.drawImage(img, 0, 0);

    const sampleIndices = [50, 280, 151];
    let r = 0,
      g = 0,
      b = 0;

    sampleIndices.forEach((idx) => {
      const lm = landmarks[idx];
      if (!lm) throw new Error("Incomplete face landmarks.");
      const px = Math.floor(THREE.MathUtils.clamp(lm.x * img.width, 0, img.width - 1));
      const py = Math.floor(THREE.MathUtils.clamp(lm.y * img.height, 0, img.height - 1));
      const data = ctx.getImageData(px, py, 1, 1).data;
      r += data[0] ?? 0;
      g += data[1] ?? 0;
      b += data[2] ?? 0;
    });

    r = Math.round(r / sampleIndices.length);
    g = Math.round(g / sampleIndices.length);
    b = Math.round(b / sampleIndices.length);

    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  /**
   * Bygger 1024x1024 UV-ansigtstekstur (retter hældning op + blender kanter ind i hudtonen)
   * samt et gråtone 3D-dybdekort ud fra z-værdierne i de 478 ansigtspunkter.
   */
  private buildUVAndDepthMaps(
    img: HTMLImageElement,
    landmarks: NormalizedLandmark[],
    skinColor: string
  ): { faceTexture: THREE.CanvasTexture; bumpTexture: THREE.CanvasTexture } {
    const size = 1024;

    const texCanvas = document.createElement("canvas");
    texCanvas.width = size;
    texCanvas.height = size;
    const ctx = texCanvas.getContext("2d");

    if (!ctx) throw new Error("Canvas is unavailable.");
    ctx.fillStyle = skinColor;
    ctx.fillRect(0, 0, size, size);

    const leftEye = landmarks[33];
    const rightEye = landmarks[263];
    const nose = landmarks[1];

    if (!leftEye || !rightEye || !nose) throw new Error("Incomplete face landmarks.");
    const angle = Math.atan2(
      (rightEye.y - leftEye.y) * img.height,
      (rightEye.x - leftEye.x) * img.width
    );

    let minX = 1,
      maxX = 0,
      minY = 1,
      maxY = 0;
    for (const lm of landmarks) {
      if (lm.x < minX) minX = lm.x;
      if (lm.x > maxX) maxX = lm.x;
      if (lm.y < minY) minY = lm.y;
      if (lm.y > maxY) maxY = lm.y;
    }

    const faceW = (maxX - minX) * img.width;
    const faceH = (maxY - minY) * img.height;
    if (faceW <= 0 || faceH <= 0) throw new Error("Invalid face bounds.");
    const targetW = size * 0.36;
    const targetH = targetW * (faceH / faceW);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.5, targetW * 0.48, targetH * 0.52, 0, 0, Math.PI * 2);
    ctx.clip();

    ctx.translate(size * 0.5, size * 0.5);
    ctx.rotate(-angle);
    ctx.drawImage(
      img,
      nose.x * img.width - faceW * 0.55,
      nose.y * img.height - faceH * 0.52,
      faceW * 1.1,
      faceH * 1.1,
      -targetW * 0.55,
      -targetH * 0.55,
      targetW * 1.1,
      targetH * 1.1
    );
    ctx.restore();

    const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      targetW * 0.34,
      size * 0.5,
      size * 0.5,
      targetW * 0.52
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, skinColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = 512;
    bumpCanvas.height = 512;
    const bCtx = bumpCanvas.getContext("2d");
    if (!bCtx) throw new Error("Canvas is unavailable.");
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 512, 512);

    for (const lm of landmarks) {
      const depth = THREE.MathUtils.clamp(128 - lm.z * 900, 40, 245);
      const bx = 256 + ((lm.x - nose.x) / (maxX - minX)) * 180;
      const by = 256 + ((lm.y - nose.y) / (maxY - minY)) * 210;

      bCtx.fillStyle = `rgb(${depth},${depth},${depth})`;
      bCtx.beginPath();
      bCtx.arc(bx, by, 6, 0, Math.PI * 2);
      bCtx.fill();
    }

    const faceTexture = new THREE.CanvasTexture(texCanvas);
    faceTexture.colorSpace = THREE.SRGBColorSpace;
    faceTexture.needsUpdate = true;

    const bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.needsUpdate = true;

    return { faceTexture, bumpTexture };
  }

  public dispose(): void {
    this.faceLandmarker?.close(); this.poseLandmarker?.close(); this.isReady = false;
  }

  private fileToImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }
}
