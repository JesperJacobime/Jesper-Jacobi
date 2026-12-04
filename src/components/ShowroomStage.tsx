import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { AvatarEngine } from "@/engine/AvatarEngine";
import type { WardrobeItem } from "@/lib/wardrobe";

function material(item: WardrobeItem) {
  const base = { color: new THREE.Color(item.color) };
  if (item.finish === "metal") return new THREE.MeshStandardMaterial({ ...base, roughness: 0.22, metalness: 0.95 });
  if (item.finish === "leather") return new THREE.MeshStandardMaterial({ ...base, roughness: 0.38, metalness: 0.2 });
  if (item.finish === "knit") return new THREE.MeshStandardMaterial({ ...base, roughness: 0.92, metalness: 0.02 });
  return new THREE.MeshStandardMaterial({ ...base, roughness: 0.72, metalness: 0.06 });
}

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, pos: [number, number, number], scale?: [number, number, number], rotZ = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  if (scale) m.scale.set(...scale);
  m.rotation.z = rotZ;
  m.castShadow = true;
  return m;
}

/** Builds one procedural garment sized to the AvatarEngine body. */
export function buildGarment(item: WardrobeItem): THREE.Group {
  const g = new THREE.Group();
  g.name = `garment_${item.category}`;
  const mat = material(item);
  const sleeves = (r: number, len: number, y: number) => [-1, 1].forEach((s) => g.add(mesh(new THREE.CylinderGeometry(r, r * 0.78, len, 20), mat, [s * 0.275, y, 0.01], undefined, s * 0.14)));
  switch (item.category) {
    case "shirts": {
      g.add(mesh(new THREE.CylinderGeometry(0.205, 0.172, 0.58, 32), mat, [0, 1.21, 0], [1.12, 1, 0.74]));
      if (item.style !== "tee") sleeves(0.06, 0.5, 1.2);
      else sleeves(0.064, 0.2, 1.36);
      if (item.style === "turtleneck") g.add(mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.1, 24), mat, [0, 1.54, 0]));
      if (item.style === "shirt") g.add(mesh(new THREE.TorusGeometry(0.08, 0.014, 8, 24), mat, [0, 1.5, 0.01], [1, 1, 0.6]));
      break;
    }
    case "jackets": {
      const long = item.style === "coat";
      const h = long ? 1.18 : 0.61;
      g.add(mesh(new THREE.CylinderGeometry(0.226, long ? 0.265 : 0.198, h, 32, 1, true, 0.35, Math.PI * 2 - 0.7), mat, [0, long ? 0.94 : 1.22, 0], [1.15, 1, 0.8]));
      sleeves(0.072, 0.58, 1.18);
      if (item.style === "bomber") g.add(mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 32), mat, [0, 0.93, 0], [1.15, 1, 0.8]).rotateX(Math.PI / 2));
      if (item.style === "biker") {
        const zip = new THREE.MeshStandardMaterial({ color: 0xaeb4bc, metalness: 0.9, roughness: 0.25 });
        g.add(mesh(new THREE.BoxGeometry(0.012, 0.58, 0.012), zip, [-0.075, 1.22, 0.16]), mesh(new THREE.BoxGeometry(0.012, 0.58, 0.012), zip, [0.075, 1.22, 0.16]));
      }
      g.children.forEach((c) => { if (c instanceof THREE.Mesh) (c.material as THREE.Material).side = THREE.DoubleSide; });
      break;
    }
    case "trousers": {
      const wide = item.style === "cargo" ? 1.15 : item.style === "tailored" ? 1.05 : 1;
      g.add(mesh(new THREE.CylinderGeometry(0.185, 0.18, 0.22, 28), mat, [0, 0.86, 0], [1.08, 1, 0.76]));
      [-0.105, 0.105].forEach((x) => {
        g.add(mesh(new THREE.CylinderGeometry(0.088 * wide, 0.06 * wide, 0.78, 24), mat, [x, 0.44, 0]));
        if (item.style === "cargo") g.add(mesh(new THREE.BoxGeometry(0.05, 0.1, 0.07), mat, [x * 1.85, 0.52, 0.01]));
      });
      break;
    }
    case "shoes": {
      const h = item.style === "boots" ? 0.15 : 0.085;
      [-0.105, 0.105].forEach((x) => {
        g.add(mesh(new THREE.BoxGeometry(0.105, h, 0.24), mat, [x, h / 2, 0.045]));
        if (item.style === "sneakers") g.add(mesh(new THREE.BoxGeometry(0.11, 0.025, 0.25), new THREE.MeshStandardMaterial({ color: 0xf5f5f2, roughness: 0.6 }), [x, 0.012, 0.045]));
      });
      break;
    }
    case "watches": {
      const strap = new THREE.MeshStandardMaterial({ color: item.style === "dress" ? 0x15161a : item.color, roughness: 0.35, metalness: item.style === "dress" ? 0.1 : 0.85 });
      const r = item.style === "diver" ? 0.03 : 0.024;
      g.add(mesh(new THREE.TorusGeometry(0.04, 0.008, 8, 24), strap, [-0.305, 0.93, 0.02], undefined).rotateX(Math.PI / 2));
      g.add(mesh(new THREE.CylinderGeometry(r, r, 0.012, 32), mat, [-0.305, 0.93, 0.062]).rotateX(Math.PI / 2));
      g.add(mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.004, 32), new THREE.MeshPhysicalMaterial({ color: 0x0b0c0f, roughness: 0.05, clearcoat: 1 }), [-0.305, 0.93, 0.069]).rotateX(Math.PI / 2));
      break;
    }
  }
  return g;
}

function disposeGroup(g: THREE.Object3D) {
  g.traverse((n) => { if (n instanceof THREE.Mesh) { n.geometry.dispose(); (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => m.dispose()); } });
}

type Props = { worn: WardrobeItem[]; focus: "full" | "watch" };

export default function ShowroomStage({ worn, focus }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stage = useRef<{ engine: AvatarEngine; garments: THREE.Group; controls: OrbitControls; camera: THREE.PerspectiveCamera } | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x101114, 5, 10);
    const camera = new THREE.PerspectiveCamera(32, mount.clientWidth / mount.clientHeight, 0.05, 50);
    camera.position.set(0, 1.25, 3.8);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.95, 0);
    controls.enableDamping = true;
    controls.minDistance = 0.6;
    controls.maxDistance = 6;
    controls.maxPolarAngle = Math.PI * 0.55;
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 0.8;

    scene.add(new THREE.HemisphereLight(0xe8ebef, 0x101114, 0.6));
    const key = new THREE.SpotLight(0xfbfcff, 40, 10, Math.PI / 6, 0.5);
    key.position.set(1.5, 4, 2.5); key.castShadow = true; key.target.position.set(0, 0.9, 0);
    scene.add(key, key.target);
    const rim = new THREE.DirectionalLight(0xd5d8dc, 1.6); rim.position.set(-2.5, 2.5, -2); scene.add(rim);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(1.1, 64), new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.3, metalness: 0.6 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.008, 8, 128), new THREE.MeshStandardMaterial({ color: 0xd5d8dc, metalness: 1, roughness: 0.2 }));
    ring.rotation.x = Math.PI / 2; scene.add(ring);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.3, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.95, roughness: 0.05, thickness: 0.02, transparent: true, opacity: 0.12, side: THREE.DoubleSide }));
    glass.position.y = 1.15; scene.add(glass);

    const engine = new AvatarEngine({}, { jacket_black: false, coat_long: false, tshirt_black: false, pants_black: false, shoes_boots: false, sunglasses_wayfarer: false });
    engine.root.traverse((n) => { if (n instanceof THREE.Mesh) n.castShadow = true; });
    const garments = new THREE.Group();
    engine.root.children[0]?.add(garments);
    scene.add(engine.root);
    stage.current = { engine, garments, controls, camera };

    let raf = 0;
    const loop = () => { controls.update(); renderer.render(scene, camera); raf = requestAnimationFrame(loop); };
    loop();
    const onResize = () => { camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight); };
    const ro = new ResizeObserver(onResize); ro.observe(mount);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      disposeGroup(garments); engine.dispose(); disposeGroup(scene); renderer.dispose();
      renderer.domElement.remove(); stage.current = null;
    };
  }, []);

  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    s.garments.children.slice().forEach((c) => { s.garments.remove(c); disposeGroup(c); });
    worn.forEach((item) => s.garments.add(buildGarment(item)));
  }, [worn]);

  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    if (focus === "watch") { s.controls.target.set(-0.3, 0.93, 0); s.camera.position.set(-0.55, 1.05, 0.75); s.controls.autoRotate = false; }
    else { s.controls.target.set(0, 0.95, 0); s.camera.position.set(0, 1.25, 3.8); s.controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  }, [focus]);

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" data-testid="showroom-canvas" />;
}
