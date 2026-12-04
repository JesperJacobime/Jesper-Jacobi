/**
 * ============================================================================
 *  JESPER JACOBI — PROPRIETARY 3D AVATAR ENGINE (v1.0)
 *  Copyright (c) 2026 Jesper Jacobi. All Rights Reserved.
 *  PRIVATE & CONFIDENTIAL — Kun til autoriseret brug på jesperjacobi.com.
 *  Uautoriseret kopiering, videredistribution eller brug er forbudt.
 * ============================================================================
 */

import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

export interface AvatarProportions {
  /** Samlet højde-skalering (0.85 - 1.15) */
  height: number;
  /** Skulderbredde (0.85 - 1.25) */
  shoulders: number;
  /** Bryst/overkrop-dybde (0.85 - 1.25) */
  torso: number;
  /** Hovedstørrelse (0.90 - 1.12) */
  headScale: number;
  /** Hudtone (hex, f.eks. "#e0b596") */
  skinColor: string;
  /** Hårfarve (hex, f.eks. "#231c18") */
  hairColor: string;
}

export interface WardrobeState {
  jacket_black: boolean;
  coat_long: boolean;
  tshirt_black: boolean;
  pants_black: boolean;
  shoes_boots: boolean;
  sunglasses_wayfarer: boolean;
}

export const DEFAULT_PROPORTIONS: AvatarProportions = {
  height: 1.0,
  shoulders: 1.05,
  torso: 1.0,
  headScale: 1.0,
  skinColor: "#dfb393",
  hairColor: "#241d18",
};

export const DEFAULT_WARDROBE: WardrobeState = {
  jacket_black: true,
  coat_long: false,
  tshirt_black: true,
  pants_black: true,
  shoes_boots: true,
  sunglasses_wayfarer: true,
};

export class AvatarEngine {
  public readonly root: THREE.Group;
  private readonly bodyGroup: THREE.Group;
  private readonly upperBodyGroup: THREE.Group;
  private readonly headGroup: THREE.Group;

  private proportions: AvatarProportions;
  private wardrobe: WardrobeState;

  private skinMaterial = new THREE.MeshStandardMaterial();
  private hairMaterial = new THREE.MeshStandardMaterial();
  private faceTextureMaterial = new THREE.MeshStandardMaterial();
  private wardrobeMeshes: Map<keyof WardrobeState, THREE.Object3D> = new Map();

  constructor(
    initialProportions: Partial<AvatarProportions> = {},
    initialWardrobe: Partial<WardrobeState> = {}
  ) {

    this.proportions = { ...DEFAULT_PROPORTIONS, ...initialProportions };
    this.wardrobe = { ...DEFAULT_WARDROBE, ...initialWardrobe };

    this.root = new THREE.Group();
    this.root.name = "JesperJacobi_Avatar_Root";
    this.root.userData = {
      owner: "Jesper Jacobi",
      license: "Proprietary - Private Use Only",
      engine: "JJ-AvatarEngine-v1",
    };

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.name = "body_core";
    this.upperBodyGroup = new THREE.Group();
    this.upperBodyGroup.name = "upper_body_rig";
    this.headGroup = new THREE.Group();
    this.headGroup.name = "head_rig";

    this.bodyGroup.add(this.upperBodyGroup);
    this.upperBodyGroup.add(this.headGroup);
    this.root.add(this.bodyGroup);

    this.initMaterials();
    this.buildBaseHuman();
    this.buildModularWardrobe();
    this.applyProportions(this.proportions);
    this.applyWardrobe(this.wardrobe);
  }

  private initMaterials(): void {
    this.skinMaterial.color.set(this.proportions.skinColor);
    this.skinMaterial.roughness = 0.58; this.skinMaterial.metalness = 0.04;
    if (!this.faceTextureMaterial.map) this.faceTextureMaterial.color.set(this.proportions.skinColor);
    this.faceTextureMaterial.roughness = 0.52; this.faceTextureMaterial.metalness = 0.03;
    this.hairMaterial.color.set(this.proportions.hairColor);
    this.hairMaterial.roughness = 0.42; this.hairMaterial.metalness = 0.12;
  }

  /** Bygger base-kroppen (navngivet så GalleryGlassBox skjuler den fra tøj-toggles) */
  private buildBaseHuman(): void {
    // Hals
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.072, 0.14, 24),
      this.skinMaterial
    );
    neck.name = "body_neck";
    neck.position.set(0, 1.54, 0);
    this.upperBodyGroup.add(neck);

    // Hoved (klargjort til UV-ansigtsprojektion i Trin 2)
    const headMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.118, 40, 40),
      this.faceTextureMaterial
    );
    headMesh.name = "head_face";
    headMesh.scale.set(0.92, 1.12, 0.98);
    headMesh.position.set(0, 1.69, 0.01);
    this.headGroup.add(headMesh);

    // Tilbagestrøget frisure
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.122, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.56),
      this.hairMaterial
    );
    hairCrown.name = "hair_crown";
    hairCrown.scale.set(0.95, 1.05, 1.04);
    hairCrown.position.set(0, 1.715, -0.008);
    hairCrown.rotation.x = -0.18;
    this.headGroup.add(hairCrown);

    // Indre torso-kerne
    const coreTorso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.155, 0.56, 28),
      this.skinMaterial
    );
    coreTorso.name = "body_torso";
    coreTorso.scale.set(1.12, 1, 0.72);
    coreTorso.position.set(0, 1.22, 0);
    this.upperBodyGroup.add(coreTorso);

    // Hænder (synlige under ærmer)
    [-0.31, 0.31].forEach((x, idx) => {
      const hand = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.036, 0.09, 8, 16),
        this.skinMaterial
      );
      hand.name = idx === 0 ? "body_hand_left" : "body_hand_right";
      hand.position.set(x, 0.86, 0.02);
      hand.rotation.z = idx === 0 ? -0.12 : 0.12;
      this.upperBodyGroup.add(hand);
    });
  }

  /**
   * Bygger modulære tøjlag.
   * Navnene matcher direkte `classifyMesh()` i GalleryGlassBox.tsx:
   * - jacket / coat / tshirt -> "Overtøj & Top"
   * - pants -> "Bukser"
   * - shoes -> "Sko"
   * - sunglasses -> "Tilbehør"
   */
  private buildModularWardrobe(): void {
    const matteBlack = new THREE.MeshStandardMaterial({
      color: 0x111215,
      roughness: 0.78,
      metalness: 0.06,
    });
    const leatherBlack = new THREE.MeshStandardMaterial({
      color: 0x15161a,
      roughness: 0.38,
      metalness: 0.22,
    });
    const gunmetal = new THREE.MeshStandardMaterial({
      color: 0x6b7280,
      roughness: 0.28,
      metalness: 0.9,
    });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x050608,
      roughness: 0.08,
      metalness: 0.25,
      clearcoat: 1.0,
    });

    // 1. Sort T-shirt
    const tshirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.205, 0.172, 0.58, 32),
      matteBlack
    );
    tshirt.name = "tshirt_black";
    tshirt.scale.set(1.12, 1, 0.74);
    tshirt.position.set(0, 1.21, 0);
    this.upperBodyGroup.add(tshirt);
    this.wardrobeMeshes.set("tshirt_black", tshirt);

    // 2. Sort Jakke (åben front + ærmer + brystlynlås)
    const jacketGroup = new THREE.Group();
    jacketGroup.name = "jacket_black";

    const jacketShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.222, 0.195, 0.61, 32, 1, true, 0.35, Math.PI * 2 - 0.7),
      leatherBlack
    );
    jacketShell.name = "jacket_black_shell";
    jacketShell.scale.set(1.14, 1, 0.78);
    jacketShell.position.set(0, 1.22, 0);
    jacketGroup.add(jacketShell);

    const zipLeft = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.58, 0.012), gunmetal);
    zipLeft.position.set(-0.075, 1.22, 0.155);
    const zipRight = zipLeft.clone();
    zipRight.position.x = 0.075;
    jacketGroup.add(zipLeft, zipRight);

    [-0.275, 0.275].forEach((x, idx) => {
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.052, 0.56, 20),
        leatherBlack
      );
      sleeve.position.set(x, 1.18, 0.01);
      sleeve.rotation.z = idx === 0 ? -0.14 : 0.14;
      jacketGroup.add(sleeve);
    });

    this.upperBodyGroup.add(jacketGroup);
    this.wardrobeMeshes.set("jacket_black", jacketGroup);

    // 3. Lang Sort Galleri-frakke (som på Platinum Showroom-konceptet)
    const coatGroup = new THREE.Group();
    coatGroup.name = "coat_long";

    const coatBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.228, 0.265, 1.18, 32, 1, true, 0.32, Math.PI * 2 - 0.64),
      matteBlack
    );
    coatBody.name = "coat_long_shell";
    coatBody.scale.set(1.16, 1, 0.8);
    coatBody.position.set(0, 0.94, 0);
    coatGroup.add(coatBody);

    [-0.28, 0.28].forEach((x, idx) => {
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.056, 0.58, 20),
        matteBlack
      );
      sleeve.position.set(x, 1.18, 0.01);
      sleeve.rotation.z = idx === 0 ? -0.14 : 0.14;
      coatGroup.add(sleeve);
    });

    this.upperBodyGroup.add(coatGroup);
    this.wardrobeMeshes.set("coat_long", coatGroup);

    // 4. Sorte Slim Bukser
    const pantsGroup = new THREE.Group();
    pantsGroup.name = "pants_black";

    const pelvis = new THREE.Mesh(
      new THREE.CylinderGeometry(0.185, 0.18, 0.22, 28),
      matteBlack
    );
    pelvis.scale.set(1.08, 1, 0.76);
    pelvis.position.set(0, 0.86, 0);
    pantsGroup.add(pelvis);

    [-0.105, 0.105].forEach((x) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.088, 0.06, 0.78, 24),
        matteBlack
      );
      leg.position.set(x, 0.44, 0);
      pantsGroup.add(leg);
    });

    this.bodyGroup.add(pantsGroup);
    this.wardrobeMeshes.set("pants_black", pantsGroup);

    // 5. Sorte Støvler / Sneakers
    const shoesGroup = new THREE.Group();
    shoesGroup.name = "shoes_boots";

    [-0.105, 0.105].forEach((x) => {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.085, 0.24), leatherBlack);
      shoe.position.set(x, 0.0425, 0.045);
      shoesGroup.add(shoe);
    });

    this.bodyGroup.add(shoesGroup);
    this.wardrobeMeshes.set("shoes_boots", shoesGroup);

    // 6. Sorte Wayfarer-solbriller
    const glassesGroup = new THREE.Group();
    glassesGroup.name = "sunglasses_wayfarer";

    [-0.042, 0.042].forEach((x) => {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.042, 0.012), lensMat);
      lens.position.set(x, 1.705, 0.118);
      glassesGroup.add(lens);
    });

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.01, 0.012), leatherBlack);
    bridge.position.set(0, 1.712, 0.118);
    glassesGroup.add(bridge);

    this.headGroup.add(glassesGroup);
    this.wardrobeMeshes.set("sunglasses_wayfarer", glassesGroup);
  }

  /** Opdater kropsproportioner og farver live */
  public applyProportions(next: Partial<AvatarProportions>): void {
    this.proportions = { ...this.proportions, ...next };

    this.root.scale.set(
      this.proportions.shoulders,
      this.proportions.height,
      this.proportions.torso
    );
    this.headGroup.scale.setScalar(this.proportions.headScale);

    this.skinMaterial.color.set(this.proportions.skinColor);
    if (!this.faceTextureMaterial.map) this.faceTextureMaterial.color.set(this.proportions.skinColor);
    this.hairMaterial.color.set(this.proportions.hairColor);
  }

  /** Tænd/sluk tøjlag live */
  public applyWardrobe(next: Partial<WardrobeState>): void {
    this.wardrobe = { ...this.wardrobe, ...next };
    (Object.keys(this.wardrobe) as Array<keyof WardrobeState>).forEach((key) => {
      const obj = this.wardrobeMeshes.get(key);
      if (obj) obj.visible = this.wardrobe[key];
    });
  }

  /** Klargjort til Trin 2 (FaceMapper.ts): lægger projiceret ansigtstekstur på 3D-hovedet */
  public applyFaceTexture(texture: THREE.Texture, bump?: THREE.Texture): void {
    this.faceTextureMaterial.map?.dispose();
    this.faceTextureMaterial.bumpMap?.dispose();
    this.faceTextureMaterial.bumpMap = bump ?? null;
    this.faceTextureMaterial.bumpScale = 0.008;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.flipY = true;
    this.faceTextureMaterial.map = texture;
    this.faceTextureMaterial.color.setHex(0xffffff);
    this.faceTextureMaterial.needsUpdate = true;
  }

  /** Genererer en diskret Idle-vejrtrækningsanimation, som følger med i .GLB-eksporten */
  public createIdleAnimation(): THREE.AnimationClip {
    const times = [0, 1.8, 3.6];
    const breathTrack = new THREE.VectorKeyframeTrack(
      "upper_body_rig.position",
      times,
      [0, 0, 0, 0, 0.012, 0, 0, 0, 0]
    );
    const headTurnTrack = new THREE.QuaternionKeyframeTrack(
      "head_rig.quaternion",
      [0, 1.2, 2.4, 3.6],
      [
        ...new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)).toArray(),
        ...new THREE.Quaternion().setFromEuler(new THREE.Euler(0.02, 0.08, 0)).toArray(),
        ...new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.01, -0.07, 0)).toArray(),
        ...new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)).toArray(),
      ]
    );

    return new THREE.AnimationClip("Idle_Breathing", 3.6, [breathTrack, headTurnTrack]);
  }

  /** Eksporterer hele avataren + tøjlag + animation som binær .GLB Blob */
  public async exportGLB(): Promise<Blob> {
    const exporter = new GLTFExporter();
    const idleClip = this.createIdleAnimation();

    return new Promise((resolve, reject) => {
      exporter.parse(
        this.root,
        (result) => {
          if (result instanceof ArrayBuffer) {
            resolve(new Blob([result], { type: "model/gltf-binary" }));
          } else {
            reject(new Error("Kunne ikke eksportere som binær .GLB"));
          }
        },
        (error) => reject(error),
        {
          binary: true,
          onlyVisible: false,
          animations: [idleClip],
        }
      );
    });
  }

  public dispose(): void {
    this.root.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      node.geometry.dispose();
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach((material) => {
        if (material instanceof THREE.MeshStandardMaterial) { material.map?.dispose(); material.bumpMap?.dispose(); }
        material.dispose();
      });
    });
  }

  /** Downloader færdig .GLB direkte til din computer (klar til /public/jesper.glb) */
  public async downloadGLB(filename = "jesper-jacobi-edition01.glb"): Promise<void> {
    const blob = await this.exportGLB();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
