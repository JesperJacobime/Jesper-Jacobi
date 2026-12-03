import { useEffect, useRef, useState } from "react";
import { ImagePlus, ScanLine, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildDepthMapFromImage, createDefaultHumanPortrait } from "@/lib/vitrine-depth";
import { getVitrineSettings } from "@/lib/vitrine";

type View = "3d" | "depth" | "original";
type Light = "white" | "champagne" | "noir";
const LIGHTS: { id: Light; label: string }[] = [
  { id: "white", label: "White" }, { id: "champagne", label: "Platinum" }, { id: "noir", label: "Noir" },
];

export function VitrineBox() {
  const [image, setImage] = useState<string | null>(null);
  const [view, setView] = useState<View>("3d");
  const [light, setLight] = useState<Light>("white");
  const [depth, setDepth] = useState(26);
  const [life, setLife] = useState(75);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [stored, setStored] = useState<string | null>(null);
  const mount = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const settings = useRef({ view, light, depth, life });
  useEffect(() => { settings.current = { view, light, depth, life }; }, [view, light, depth, life]);

  useEffect(() => {
    let alive = true;
    getVitrineSettings().then((s) => {
      if (!alive || !s) return;
      setLight(s.light); setDepth(s.depth); setLife(s.life);
      if (s.portrait_url) setStored(s.portrait_url);
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (progress === null) return;
    const started = performance.now();
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round((performance.now() - started) / 21));
      if (next === 100) { window.clearInterval(timer); setProgress(null); setView("3d"); }
      else setProgress(next);
    }, 60);
    return () => window.clearInterval(timer);
  }, [progress === null]);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};
    setError("");
    async function start() {
      const THREE = await import("three");
      if (disposed || !host) return;
      const img = new Image();
      const src = image ?? stored;
      if (src?.startsWith("http")) img.crossOrigin = "anonymous";
      img.src = src ?? createDefaultHumanPortrait();
      try { await img.decode(); } catch { img.removeAttribute("crossorigin"); img.src = createDefaultHumanPortrait(); await img.decode(); }
      if (disposed) return;
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.domElement.setAttribute("aria-label", "Interactive Jesper Jacobi portrait");
      renderer.domElement.setAttribute("role", "img");
      host.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 2 / 3, 0.1, 100);
      camera.position.z = 5.1;
      const cols = 44, rows = 62;
      const depths = buildDepthMapFromImage(img, cols, rows);
      const geometry = new THREE.PlaneGeometry(2, 3, cols - 1, rows - 1);
      const texture = new THREE.Texture(img);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
      const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
      const positions = geometry.getAttribute("position");
      const base = new Float32Array(positions.array);
      const colors = new Float32Array(cols * rows * 3);
      for (let i = 0; i < depths.length; i++) {
        const z = depths[i] ?? 0;
        colors[i * 3] = z; colors[i * 3 + 1] = z; colors[i * 3 + 2] = z;
      }
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      const observer = new ResizeObserver(() => {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      });
      observer.observe(host);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      const palette = new Map<Light, InstanceType<typeof THREE.Color>>();
      const sample = document.createElement("canvas");
      sample.width = 1; sample.height = 1;
      const sampleContext = sample.getContext("2d");
      for (const preset of LIGHTS) {
        const token = preset.id === "champagne" ? "--primary" : preset.id === "noir" ? "--muted-foreground" : "--foreground";
        if (sampleContext) {
          sampleContext.fillStyle = getComputedStyle(host).getPropertyValue(token).trim();
          sampleContext.fillRect(0, 0, 1, 1);
          const channels = sampleContext.getImageData(0, 0, 1, 1).data;
          palette.set(preset.id, new THREE.Color().setRGB((channels[0] ?? 255) / 255, (channels[1] ?? 255) / 255, (channels[2] ?? 255) / 255, THREE.SRGBColorSpace));
        }
      }
      let frame = 0;
      const began = performance.now();
      let x = 0, y = 0;
      const draw = (now: number) => {
        if (disposed) return;
        const s = settings.current;
        const t = (now - began) / 1000;
        const motion = reduced.matches ? 0 : s.life / 100;
        x += (pointer.current.x - x) * 0.08;
        y += (pointer.current.y - y) * 0.08;
        for (let i = 0; i < positions.count; i++) {
          const z = depths[i] ?? 0;
          const ny = Math.floor(i / cols) / (rows - 1);
          const breath = Math.exp(-Math.pow((ny - 0.38) / 0.18, 2)) * Math.sin(t * 1.65) * 0.008 * motion;
          positions.setXYZ(i, (base[i * 3] ?? 0) * (1 + breath), base[i * 3 + 1] ?? 0, s.view === "original" ? 0 : z * s.depth / 100);
        }
        positions.needsUpdate = true;
        mesh.rotation.y = s.view === "original" ? 0 : x * 0.1 + Math.sin(t * 0.85) * 0.025 * motion;
        mesh.rotation.x = s.view === "original" ? 0 : -y * 0.06 + Math.cos(t * 0.62) * 0.015 * motion;
        const isDepth = s.view === "depth";
        if (material.vertexColors !== isDepth) { material.vertexColors = isDepth; material.map = isDepth ? null : texture; material.needsUpdate = true; }
        const tint = palette.get(s.light);
        if (tint) material.color.copy(tint);
        renderer.render(scene, camera);
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
      cleanup = () => { cancelAnimationFrame(frame); observer.disconnect(); geometry.dispose(); material.dispose(); texture.dispose(); renderer.dispose(); renderer.domElement.remove(); };
    }
    start().catch(() => { if (!disposed) setError("The portrait could not be displayed. Please try another image."); });
    return () => { disposed = true; cleanup(); };
  }, [image, stored]);

  return (
    <div className="vitrine-stage relative w-full overflow-hidden" data-light={light}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); pointer.current = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 }; }}
      onPointerLeave={() => { pointer.current = { x: 0, y: 0 }; }}>
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-3 pt-3">
        <div className="flex gap-1">
          <input ref={file} type="file" accept="image/*" aria-label="Upload portrait" className="hidden" onChange={(e) => {
            const selected = e.target.files?.[0];
            if (!selected) return;
            if (!selected.type.startsWith("image/") || selected.size > 10 * 1024 * 1024) { setError("Choose an image smaller than 10 MB."); return; }
            const reader = new FileReader();
            reader.onerror = () => setError("The image could not be opened.");
            reader.onload = () => { if (typeof reader.result === "string") { setImage(reader.result); setProgress(0); } };
            reader.readAsDataURL(selected);
          }} />
          <Button variant="ghost" size="icon" title="Upload photo" aria-label="Upload photo" onClick={() => file.current?.click()}><ImagePlus /></Button>
          <Button variant="ghost" size="icon" title="Scan portrait" aria-label="Scan portrait" disabled={progress !== null} onClick={() => setProgress(0)}><ScanLine /></Button>
          {image && <Button variant="ghost" size="icon" title="Restore portrait" aria-label="Restore portrait" onClick={() => { setImage(null); if (file.current) file.current.value = ""; }}><RotateCcw /></Button>}
        </div>
        <div className="flex gap-0.5" role="group" aria-label="Gallery lighting">
          {LIGHTS.map((l) => <Button key={l.id} size="sm" variant={light === l.id ? "secondary" : "ghost"} aria-pressed={light === l.id} onClick={() => setLight(l.id)} className="px-2 text-[10px]">{l.label}</Button>)}
        </div>
      </div>
      <div className="vitrine-viewport relative">
        <div ref={mount} className="absolute inset-0" />
        <div className="vitrine-beam pointer-events-none absolute inset-0" />
        {progress !== null && <div className="pointer-events-none absolute inset-0"><div className="vitrine-scan absolute inset-x-3" style={{ top: `${progress}%` }} /><p className="absolute bottom-3 inset-x-0 text-center text-xs text-primary" role="status">SCANNING {progress}%</p></div>}
        {error && <p role="alert" className="absolute inset-x-5 top-1/2 text-center text-sm text-destructive">{error}</p>}
      </div>
      <div className="relative z-10 px-3 pb-4 text-center">
        <div className="vitrine-plinth mx-auto mb-3 h-3 w-3/4 rounded-[50%]" />
        <h1 className="font-display text-lg font-medium">JESPER JACOBI</h1>
        <p className="mt-1 text-[9px] text-muted-foreground">EDITION 01</p>
        <div className="mt-4 flex justify-center gap-1" role="group" aria-label="Portrait view">
          {([{ id: "3d", label: "3D Live" }, { id: "depth", label: "Depth map" }, { id: "original", label: "Original" }] as const).map((v) => <Button key={v.id} size="sm" variant={view === v.id ? "default" : "ghost"} aria-pressed={view === v.id} onClick={() => setView(v.id)} className="px-2 text-[10px]">{v.label}</Button>)}
        </div>
        <div className="mt-3 flex justify-center gap-4 text-[10px] text-muted-foreground">
          <label className="flex items-center gap-2">Depth<input aria-label="Depth" type="range" min="0" max="55" value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="w-16 accent-primary" /></label>
          <label className="flex items-center gap-2">Life<input aria-label="Life" type="range" min="0" max="100" value={life} onChange={(e) => setLife(Number(e.target.value))} className="w-16 accent-primary" /></label>
        </div>
      </div>
    </div>
  );
}