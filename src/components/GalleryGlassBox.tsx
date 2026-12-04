import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Button } from "@/components/ui/button";
import { avatarGarments, defaultAvatarConfig, toggleAvatarLayer, type AvatarConfig } from "@/lib/avatar";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type LightMode = "PLATINUM SHOWROOM" | "GALLERY WHITE" | "STEALTH";

type WardrobeCategory = "Overtøj & Top" | "Bukser" | "Sko" | "Tilbehør" | "Øvrige lag";

interface WardrobeItem {
  id: string;
  name: string;
  label: string;
  category: WardrobeCategory;
  visible: boolean;
}

export interface OutfitOption {
  id: string;
  label: string;
  modelUrl: string;
}

interface GalleryGlassBoxProps {
  source?: { scene: THREE.Group; animations: THREE.AnimationClip[] } | null;
  /** Standard sti til din .glb-fil i /public */
  modelUrl?: string;
  /** Valgfri liste hvis du har flere separate .glb-outfits */
  outfits?: OutfitOption[];
  title?: string;
  edition?: string;
  autoRotate?: boolean;
  /** Tillad drag & drop af .glb direkte i boksen til test */
  allowUpload?: boolean;
  allowControls?: boolean;
  initialConfig?: AvatarConfig;
  onConfigChange?: (config: AvatarConfig) => void;
  onExportReady?: (exporter: (() => Promise<Blob>) | null) => void;
}

const LIGHT_MODES: LightMode[] = [
  "PLATINUM SHOWROOM",
  "GALLERY WHITE",
  "STEALTH",
];

// Kategoriserer automatisk mesh-navne fra Avaturn, Mixamo, ReadyPlayerMe og Blender
function classifyMesh(rawName: string): { category: WardrobeCategory; label: string } | null {
  const n = rawName.toLowerCase();

  // Skjul ikke kernekrop/hoved/hår fra listen, så man ikke kommer til at slå ansigtet fra
  if (
    /(head|face|eye|teeth|tongue|body|skin|hair|beard|brow|lash|skeleton|armature|bone)/.test(n) &&
    !/(jacket|coat|shirt|top|hoodie|pant|trouser|jean|shoe|boot|sneaker|glass|hat|cap)/.test(n)
  ) {
    return null;
  }

  const cleanLabel = rawName
    .replace(/^avaturn_|^wolf3d_|^rpm_|^mesh_|^geo_/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\.\d+$/, "")
    .trim();

  if (/(jacket|coat|blazer|hoodie|sweater|shirt|tshirt|tee|top|vest|torso)/.test(n)) {
    return { category: "Overtøj & Top", label: cleanLabel || "Top" };
  }
  if (/(pant|trouser|jean|bottom|short|legging|skirt)/.test(n)) {
    return { category: "Bukser", label: cleanLabel || "Bukser" };
  }
  if (/(shoe|boot|sneaker|footwear|loafer|sole)/.test(n)) {
    return { category: "Sko", label: cleanLabel || "Sko" };
  }
  if (/(glass|sunglass|shades|hat|cap|watch|chain|ring|bag|backpack|headphone)/.test(n)) {
    return { category: "Tilbehør", label: cleanLabel || "Tilbehør" };
  }
  return { category: "Øvrige lag", label: cleanLabel || rawName };
}

export const GalleryGlassBox = ({
  modelUrl = "/jesper.glb",
  outfits = [],
  title = "JESPER JACOBI",
  edition = "EDITION 01",
  autoRotate = true,
  allowUpload = true,
  allowControls = true,
  initialConfig = defaultAvatarConfig(),
  onConfigChange,
  onExportReady,
  source = null,
}: GalleryGlassBoxProps) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeUrl, setActiveUrl] = useState<string>(outfits[0]?.modelUrl || modelUrl);
  const [activeOutfitId, setActiveOutfitId] = useState<string>(outfits[0]?.id || "");
  const [lightMode, setLightMode] = useState<LightMode>(initialConfig.light);
  const [status, setStatus] = useState<"loading" | "ready" | "empty">("loading");
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Animations-state
  const [animations, setAnimations] = useState<string[]>([]);
  const [activeAnim, setActiveAnim] = useState<number>(initialConfig.animation);
  const [isPlaying, setIsPlaying] = useState<boolean>(initialConfig.playing);
  const [isRotating, setIsRotating] = useState<boolean>(initialConfig.autoRotate && autoRotate);

  // Virtual Wardrobe-state
  const [wardrobeOpen, setWardrobeOpen] = useState<boolean>(false);
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);

  // Three.js refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const meshMapRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<THREE.AnimationAction[]>([]);
  const currentActionRef = useRef<THREE.AnimationAction | null>(null);
  const configRef = useRef(initialConfig);
  configRef.current = { ...configRef.current, proportions: initialConfig.proportions, source: initialConfig.source, scan: initialConfig.scan };
  const exportCallbackRef = useRef(onExportReady);
  exportCallbackRef.current = onExportReady;
  const objectUrlRef = useRef<string | null>(null);
  const loadGenerationRef = useRef(0);
  const sourceRef = useRef(source);
  sourceRef.current = source;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsRotating(false);
      setIsPlaying(false);
    }
  }, []);

  useEffect(() => {
    const config = { ...configRef.current, light: lightMode, autoRotate: isRotating, playing: isPlaying, animation: activeAnim,
      wardrobe: wardrobeItems.length ? Object.fromEntries(wardrobeItems.map((item) => [item.id, item.visible])) : configRef.current.wardrobe };
    configRef.current = config;
    onConfigChange?.(config);
  }, [lightMode, isRotating, isPlaying, activeAnim, wardrobeItems, onConfigChange]);

  const lightsRef = useRef<{
    topSpot?: THREE.SpotLight;
    rimLeft?: THREE.PointLight;
    rimRight?: THREE.PointLight;
    fill?: THREE.DirectionalLight;
    bulbMat?: THREE.MeshBasicMaterial;
    ringMat?: THREE.MeshStandardMaterial;
  }>({});

  const cycleLight = () => {
    setLightMode((prev) => {
      const idx = LIGHT_MODES.indexOf(prev);
      return LIGHT_MODES[(idx + 1) % LIGHT_MODES.length] ?? "PLATINUM SHOWROOM";
    });
  };

  // Opdater lyssætning live
  useEffect(() => {
    const { topSpot, rimLeft, rimRight, fill, bulbMat, ringMat } = lightsRef.current;
    if (!topSpot || !rimLeft || !rimRight || !fill || !bulbMat || !ringMat) return;

    if (lightMode === "PLATINUM SHOWROOM") {
      topSpot.color.setHex(0xf2f6ff);
      topSpot.intensity = 34;
      rimLeft.color.setHex(0xc8d8f0);
      rimLeft.intensity = 10;
      rimRight.color.setHex(0xe8eef8);
      rimRight.intensity = 7;
      fill.color.setHex(0xffffff);
      fill.intensity = 0.85;
      bulbMat.color.setHex(0xf5f9ff);
      ringMat.color.setHex(0xd6dce5);
    } else if (lightMode === "GALLERY WHITE") {
      topSpot.color.setHex(0xfbfcff);
      topSpot.intensity = 28;
      rimLeft.color.setHex(0xdfe4ea);
      rimLeft.intensity = 6;
      rimRight.color.setHex(0xffffff);
      rimRight.intensity = 4;
      fill.color.setHex(0xffffff);
      fill.intensity = 0.6;
      bulbMat.color.setHex(0xfdfdff);
      ringMat.color.setHex(0xc9ced6);
    } else {
      topSpot.color.setHex(0x88a8d4);
      topSpot.intensity = 18;
      rimLeft.color.setHex(0x3a649e);
      rimLeft.intensity = 9;
      rimRight.color.setHex(0x5273a8);
      rimRight.intensity = 5;
      fill.color.setHex(0xa8c0e0);
      fill.intensity = 0.35;
      bulbMat.color.setHex(0xb0ccf0);
      ringMat.color.setHex(0x5a6578);
    }
  }, [lightMode, status]);

  // Synkroniser auto-rotation
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = isRotating;
    }
  }, [isRotating]);

  // Synkroniser play/pause på animation
  useEffect(() => {
    if (mixerRef.current) {
      mixerRef.current.timeScale = isPlaying ? 1 : 0;
    }
  }, [isPlaying]);

  // Skift animation med glidende crossfade
  const switchAnimation = useCallback((index: number) => {
    const nextAction = actionsRef.current[index];
    if (!nextAction) return;

    const prevAction = currentActionRef.current;
    if (prevAction && prevAction !== nextAction) {
      nextAction.reset();
      nextAction.setEffectiveTimeScale(1);
      nextAction.setEffectiveWeight(1);
      nextAction.play();
      prevAction.crossFadeTo(nextAction, 0.35, true);
    } else {
      nextAction.reset().play();
    }

    currentActionRef.current = nextAction;
    setActiveAnim(index);
    setIsPlaying(true);
  }, []);

  // Tænd/sluk et specifikt tøjlag i 3D-modellen
  const toggleWardrobeItem = useCallback((id: string) => {
    const obj = meshMapRef.current.get(id);
    if (!obj) return;
    obj.visible = !obj.visible;
    setWardrobeItems((prev) => {
      const next = toggleAvatarLayer(Object.fromEntries(prev.map((item) => [item.id, item.visible])), id, obj.visible);
      return prev.map((item) => {
        const visible = next[item.id] ?? item.visible;
        const mesh = meshMapRef.current.get(item.id);
        if (mesh) mesh.visible = visible;
        return { ...item, visible };
      });
    });
  }, []);

  // Indlæs .GLB-fil i scenen
  const loadModel = useCallback((url: string) => {
    const generation = ++loadGenerationRef.current;
    const scene = sceneRef.current;
    if (!scene || (!url && !sourceRef.current)) {
      setStatus("empty");
      return;
    }

    setStatus("loading");
    exportCallbackRef.current?.(null);

    // Ryd tidligere model
    if (modelGroupRef.current) {
      scene.remove(modelGroupRef.current);
      modelGroupRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      modelGroupRef.current = null;
    }

    if (mixerRef.current) {
      mixerRef.current.stopAllAction();
      mixerRef.current = null;
    }
    actionsRef.current = [];
    currentActionRef.current = null;
    meshMapRef.current.clear();

    const acceptModel = (gltf: { scene: THREE.Group; animations: THREE.AnimationClip[] }) => {
        if (generation !== loadGenerationRef.current) return;
        const model = gltf.scene;

        // Automatisk skalering og centrering på drejeskiven
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);

        const targetHeight = 2.05;
        const scale = size.y > 0 ? targetHeight / size.y : 1;
        if (!sourceRef.current) model.scale.setScalar(scale);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);

        if (!sourceRef.current) {
          model.position.x -= scaledCenter.x;
          model.position.z -= scaledCenter.z;
          model.position.y -= scaledBox.min.y - 0.12;
        } else model.position.y = 0.12;

        // Aflæs alle tøjlag til Virtual Wardrobe
        const detectedItems: WardrobeItem[] = [];
        const nodePaths = new Map<THREE.Object3D, string>();
        const collectPaths = (node: THREE.Object3D, path: string) => {
          nodePaths.set(node, path);
          node.children.forEach((child, index) => collectPaths(child, `${path}/${index}`));
        };
        collectPaths(model, "root");
        model.traverse((child) => {
          const garment = avatarGarments.some((name) => name === child.name);
          let parent = child.parent;
          while (parent && parent !== model) {
            if (avatarGarments.some((name) => name === parent?.name)) return;
            parent = parent.parent;
          }
          if ((child as THREE.Mesh).isMesh || garment) {
            child.castShadow = true;
            child.receiveShadow = true;

            const info = classifyMesh(child.name || `Lag ${detectedItems.length + 1}`);
            if (info) {
              const id = garment ? child.name : nodePaths.get(child) ?? child.name;
              child.visible = configRef.current.wardrobe[id] ?? child.visible;
              meshMapRef.current.set(id, child);
              detectedItems.push({
                id,
                name: child.name,
                label: info.label,
                category: info.category,
                visible: child.visible,
              });
            }
          }
        });

        scene.add(model);
        modelGroupRef.current = model;
        setWardrobeItems(detectedItems);

        // Opsæt animationer (f.eks. Idle, Walk, Pose)
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          mixerRef.current = mixer;

          const clipNames = gltf.animations.map((clip, i) => {
            const clean = clip.name
              .replace(/^armature\|/i, "")
              .replace(/[_-]+/g, " ")
              .trim();
            return clean || `Animation ${i + 1}`;
          });

          const actions = gltf.animations.map((clip) => mixer.clipAction(clip));
          actionsRef.current = actions;
          setAnimations(clipNames);

          // Start med Idle hvis den findes, ellers første animation
          const idleIdx = clipNames.findIndex((n) => /idle|breath|stand/i.test(n));
          const startIdx = actions[configRef.current.animation] ? configRef.current.animation : idleIdx >= 0 ? idleIdx : 0;
          const startAction = actions[startIdx];
          if (!startAction) return;
          startAction.play();
          mixer.timeScale = configRef.current.playing ? 1 : 0;
          currentActionRef.current = startAction;
          setActiveAnim(startIdx);
          setIsPlaying(configRef.current.playing);
        } else {
          setAnimations([]);
        }

        exportCallbackRef.current?.(async () => {
          const result = await new GLTFExporter().parseAsync(model, { binary: true, onlyVisible: false, animations: gltf.animations });
          if (!(result instanceof ArrayBuffer)) throw new Error("GLB export failed.");
          return new Blob([result], { type: "model/gltf-binary" });
        });
        setStatus("ready");
      };
    if (sourceRef.current) acceptModel(sourceRef.current);
    else new GLTFLoader().load(url, acceptModel, undefined, () => {
        if (generation !== loadGenerationRef.current) return;
        setStatus("empty");
      });
  }, []);

  // Initier Three.js-scene én gang
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09090b);
    scene.fog = new THREE.FogExp2(0x09090b, 0.075);
    sceneRef.current = scene;

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 580;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 1.35, 5.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 7.0;
    controls.minPolarAngle = Math.PI / 3.2;
    controls.maxPolarAngle = Math.PI / 1.95;
    controls.target.set(0, 1.15, 0);
    controls.autoRotate = isRotating;
    controls.autoRotateSpeed = 1.1;
    controlsRef.current = controls;

    // Belysning (starter i Platinum Showroom)
    scene.add(new THREE.AmbientLight(0xeef4ff, 0.4));

    const topSpot = new THREE.SpotLight(0xf2f6ff, 34, 12, Math.PI / 4.2, 0.6, 1.5);
    topSpot.position.set(0, 3.6, 0.35);
    topSpot.target.position.set(0, 0.8, 0);
    topSpot.castShadow = true;
    topSpot.shadow.mapSize.set(1024, 1024);
    topSpot.shadow.bias = -0.0005;
    scene.add(topSpot, topSpot.target);

    const rimLeft = new THREE.PointLight(0xc8d8f0, 10, 8);
    rimLeft.position.set(-1.7, 2.0, -1.4);
    scene.add(rimLeft);

    const rimRight = new THREE.PointLight(0xe8eef8, 7, 8);
    rimRight.position.set(1.7, 1.6, -1.2);
    scene.add(rimRight);

    const fill = new THREE.DirectionalLight(0xffffff, 0.85);
    fill.position.set(2, 1.8, 3);
    scene.add(fill);

    // Glasvitrine
    const vitrineGroup = new THREE.Group();
    scene.add(vitrineGroup);

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1a1c20,
      metalness: 0.9,
      roughness: 0.25,
    });

    const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.12, 1.72), frameMat);
    topCap.position.y = 2.66;
    vitrineGroup.add(topCap);

    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xf5f9ff });
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 24), bulbMat);
    bulb.position.y = 2.59;
    vitrineGroup.add(bulb);

    const postGeo = new THREE.BoxGeometry(0.032, 2.6, 0.032);
    [
      [-0.84, -0.84],
      [0.84, -0.84],
      [-0.84, 0.84],
      [0.84, 0.84],
    ].forEach(([x, z]) => {
      const post = new THREE.Mesh(postGeo, frameMat);
      post.position.set(x ?? 0, 1.3, z ?? 0);
      vitrineGroup.add(post);
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0f6ff,
      transparent: true,
      opacity: 0.13,
      roughness: 0.05,
      metalness: 0.12,
      transmission: 0.25,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.66, 2.58, 1.66), glassMat);
    glassBox.position.y = 1.3;
    vitrineGroup.add(glassBox);

    const turntable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.74, 0.12, 48),
      new THREE.MeshStandardMaterial({ color: 0x131418, metalness: 0.5, roughness: 0.3 })
    );
    turntable.position.y = 0.06;
    turntable.receiveShadow = true;
    vitrineGroup.add(turntable);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xd6dce5,
      metalness: 0.95,
      roughness: 0.2,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.012, 16, 64), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.12;
    vitrineGroup.add(ring);

    const pedestal = new THREE.Mesh(
      new THREE.BoxGeometry(1.78, 0.9, 1.78),
      new THREE.MeshStandardMaterial({ color: 0x0b0b0d, metalness: 0.25, roughness: 0.55 })
    );
    pedestal.position.y = -0.45;
    pedestal.receiveShadow = true;
    vitrineGroup.add(pedestal);

    lightsRef.current = { topSpot, rimLeft, rimRight, fill, bulbMat, ringMat };

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    let previousTime = performance.now();
    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const now = performance.now();
      const delta = Math.min((now - previousTime) / 1000, 0.05);
      previousTime = now;
      if (mixerRef.current) mixerRef.current.update(delta);
      controls.update();
      renderer.render(scene, camera);
      container.dataset["sceneReady"] = "true";
    };
    animate();

    return () => {
      loadGenerationRef.current += 1;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      exportCallbackRef.current?.(null);
      scene.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        node.geometry.dispose();
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => material.dispose());
      });
      renderer.dispose();
      renderer.domElement.remove();
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  // Genindlæs når aktiv model-URL ændres
  useEffect(() => {
    loadModel(activeUrl);
  }, [activeUrl, loadModel, source]);

  // Håndter lokal .GLB-fil (drag & drop eller upload-knap)
  const handleFile = (file?: File) => {
    if (!file || !/\.(glb|gltf)$/i.test(file.name)) return;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setActiveOutfitId("");
    setActiveUrl(url);
  };

  // Gruppér tøjlag efter kategori
  const groupedWardrobe = wardrobeItems.reduce<Record<string, WardrobeItem[]>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});

  return (
    <div
      className="relative w-full h-full min-h-[580px] rounded-2xl overflow-hidden bg-background border border-border select-none"
      onDragOver={(e) => {
        if (!allowUpload) return;
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={(e) => {
        if (!allowUpload) return;
        e.preventDefault();
        setIsDraggingFile(false);
        handleFile(e.dataTransfer.files?.[0]);
      }}
    >
      {/* 3D Canvas */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Topbar: Wardrobe + Upload til venstre, Lys-skifter til højre */}
      {allowControls && <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <Button
            onClick={() => setWardrobeOpen((v) => !v)}
            className={`px-3.5 py-1.5 rounded-full backdrop-blur-md border text-[10px] tracking-[0.2em] uppercase transition ${
              wardrobeOpen
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background/80 border-border text-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            Wardrobe {wardrobeItems.length > 0 ? `(${wardrobeItems.length})` : ""}
          </Button>

          {allowUpload && (
            <>
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-full bg-background/80 backdrop-blur-md border border-border text-[10px] tracking-[0.18em] uppercase text-muted-foreground hover:border-primary/40 hover:text-foreground transition"
              >
                + .GLB
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".glb,.gltf"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </>
          )}
        </div>

        <Button
          onClick={cycleLight}
          className="pointer-events-auto px-3.5 py-1.5 rounded-full bg-background/80 backdrop-blur-md border border-border text-[10px] tracking-[0.2em] uppercase text-foreground hover:border-primary/60 hover:text-foreground transition"
        >
          {lightMode}
        </Button>
      </div>

      }
      {/* Virtual Wardrobe skuffe */}
      {allowControls && wardrobeOpen && (
        <div className="absolute top-14 left-4 w-64 max-h-[65%] overflow-y-auto rounded-xl bg-background/95 backdrop-blur-xl border border-border p-3.5 text-left space-y-4">
          {/* Skift mellem separate .GLB-outfits hvis angivet */}
          {outfits.length > 0 && (
            <div>
              <p className="text-[9px] tracking-[0.22em] uppercase text-muted-foreground mb-2">
                Outfits
              </p>
              <div className="flex flex-wrap gap-1.5">
                {outfits.map((o) => (
                  <Button
                    key={o.id}
                    onClick={() => {
                      setActiveOutfitId(o.id);
                      setActiveUrl(o.modelUrl);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[10px] tracking-[0.12em] uppercase border transition ${
                      activeOutfitId === o.id
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-secondary text-foreground border-border hover:border-primary/30"
                    }`}
                  >
                    {o.label}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Live lag-toggles fra den indlæste .GLB */}
          {wardrobeItems.length > 0 ? (
            Object.entries(groupedWardrobe).map(([category, items]) => (
              <div key={category}>
                <p className="text-[9px] tracking-[0.22em] uppercase text-muted-foreground mb-1.5">
                  {category}
                </p>
                <div className="space-y-1">
                  {items.map((item) => (
                    <Button
                      key={item.id}
                      onClick={() => toggleWardrobeItem(item.id)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-secondary hover:bg-accent border border-border text-[11px] text-foreground transition"
                    >
                      <span className="truncate capitalize pr-2">{item.label}</span>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          item.visible ? "bg-success" : "bg-muted-foreground"
                        }`}
                      />
                    </Button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Ingen separate tøjlag fundet endnu. Upload en lagdelt{" "}
              <span className="text-foreground">.GLB</span> (f.eks. fra Avaturn) for at tænde/slukke
              jakker, bukser og sko live.
            </p>
          )}
        </div>
      )}

      {/* Animations-bar over plaketten (vises automatisk hvis modellen har animationer) */}
      {allowControls && <div className="absolute bottom-16 inset-x-4 flex items-center justify-center gap-1.5 flex-wrap pointer-events-none">
        {animations.map((name, idx) => (
          <Button
            key={`${name}-${idx}`}
            onClick={() => switchAnimation(idx)}
            className={`pointer-events-auto px-3 py-1 rounded-full text-[10px] tracking-[0.16em] uppercase border backdrop-blur-md transition ${
              activeAnim === idx
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background/80 text-foreground border-border hover:border-primary/40"
            }`}
          >
            {name}
          </Button>
        ))}

        {animations.length > 0 && (
          <Button
            onClick={() => setIsPlaying((p) => !p)}
            className="pointer-events-auto px-2.5 py-1 rounded-full text-[10px] tracking-[0.16em] uppercase bg-background/80 text-foreground border border-border hover:border-primary/40 backdrop-blur-md transition"
          >
            {isPlaying ? "Pause" : "Play"}
          </Button>
        )}

        <Button
          onClick={() => setIsRotating((r) => !r)}
          className="pointer-events-auto px-2.5 py-1 rounded-full text-[10px] tracking-[0.16em] uppercase bg-background/80 text-muted-foreground border border-border hover:border-primary/30 backdrop-blur-md transition"
        >
          {isRotating ? "360° On" : "360° Off"}
        </Button>
      </div>

      }
      {/* Drag & drop overlay */}
      {isDraggingFile && (
        <div className="pointer-events-none absolute inset-0 bg-background/95 backdrop-blur-sm flex items-center justify-center border-2 border-dashed border-primary/40 rounded-2xl">
          <p className="text-xs tracking-[0.25em] uppercase text-foreground">
            Slip din .GLB-avatar her
          </p>
        </div>
      )}

      {/* Tom-tilstand hvis filen ikke er lagt i /public endnu */}
      {status === "empty" && !isDraggingFile && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="text-[11px] tracking-[0.18em] uppercase text-muted-foreground bg-background/90 px-4 py-2 rounded-full border border-border">
            {allowUpload ? "Upload a .GLB model" : "Jesper Jacobi — model coming soon"}
          </p>
        </div>
      )}

      {/* Plakette i bunden */}
      <div className="pointer-events-none absolute bottom-4 inset-x-0 flex flex-col items-center text-center">
        <span className="text-xs font-medium tracking-[0.28em] text-foreground uppercase">
          {title}
        </span>
        <span className="mt-1 text-[10px] tracking-[0.25em] text-silver uppercase">
          {edition}
        </span>
      </div>
    </div>
  );
};
