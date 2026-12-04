import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, Save, Upload, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { avatarConfigSchema, defaultAvatarConfig, validateAvatarFile, type AvatarConfig } from "@/lib/avatar";
import { publishAvatarProject, saveAvatarProject } from "@/lib/avatar.functions";
import type { Database } from "@/integrations/supabase/types";
import type { AvatarEngine } from "@/engine/AvatarEngine";
import type { PhotoTo3DScanner } from "@/engine/PhotoTo3DScanner";

const Gallery = lazy(() => import("./GalleryGlassBox").then((m) => ({ default: m.GalleryGlassBox })));
type Project = Database["public"]["Tables"]["avatar_projects"]["Row"];

/** Mounted only inside the administrator dashboard. RLS and server functions enforce access. */
export function AvatarStudio() {
  const qc = useQueryClient();
  const saveProject = useServerFn(saveAvatarProject);
  const publishProject = useServerFn(publishAvatarProject);
  const projects = useQuery({ queryKey: ["avatar-projects"], queryFn: async () => {
    const { data, error } = await supabase.from("avatar_projects").select().order("updated_at", { ascending: false });
    if (error) throw error;
    return data;
  } });
  const [id, setId] = useState<string | null>(null);
  const [name, setName] = useState("Jesper Jacobi — Edition 01");
  const [config, setConfig] = useState<AvatarConfig>(defaultAvatarConfig);
  const [modelPath, setModelPath] = useState<string | null>(null);
  const [photoPath, setPhotoPath] = useState<string | null>(null);
  const [modelUrl, setModelUrl] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [engine, setEngine] = useState<AvatarEngine | null>(null);
  const scanner = useRef<PhotoTo3DScanner | null>(null);
  const generatedModel = useMemo(() => engine ? { scene: engine.root, animations: [engine.createIdleAnimation()] } : null, [engine]);
  const exporter = useRef<(() => Promise<Blob>) | null>(null);
  const modelInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const updateConfig = useCallback((value: AvatarConfig) => setConfig(value), []);
  const exportReady = useCallback((fn: (() => Promise<Blob>) | null) => { exporter.current = fn; setReady(Boolean(fn)); }, []);

  useEffect(() => {
    let active = true;
    import("@/engine/AvatarEngine").then(({ AvatarEngine: Engine }) => {
      const next = new Engine(defaultAvatarConfig().proportions);
      if (active) setEngine(next); else next.dispose();
    }).catch((error: unknown) => { setFailed(true); setMessage(error instanceof Error ? error.message : "Avatar engine unavailable."); });
    return () => { active = false; scanner.current?.dispose(); };
  }, []);
  useEffect(() => { engine?.applyProportions(config.proportions); }, [engine, config.proportions]);
  useEffect(() => () => engine?.dispose(), [engine]);

  async function signed(path: string) {
    const { data, error } = await supabase.storage.from("avatar-studio").createSignedUrl(path, 3600);
    if (error) throw error;
    return data.signedUrl;
  }
  async function run(action: () => Promise<void>) {
    setBusy(true); setMessage(""); setFailed(false);
    try { await action(); } catch (error) { setFailed(true); setMessage(error instanceof Error ? error.message : "Could not save."); }
    finally { setBusy(false); }
  }
  async function selectProject(project: Project) {
    await run(async () => {
      const nextConfig = avatarConfigSchema.parse(project.config);
      const [model, photo] = await Promise.all([project.model_path ? signed(project.model_path) : "", project.photo_path ? signed(project.photo_path) : ""]);
      setConfig(nextConfig); setId(project.id); setName(project.name); setModelPath(project.model_path); setPhotoPath(project.photo_path);
      setModelUrl(model); setPhotoUrl(photo);
      if (nextConfig.source === "generated" && model) {
        const [{ AvatarEngine: Engine }, { GLTFLoader }, THREE] = await Promise.all([
          import("@/engine/AvatarEngine"), import("three/examples/jsm/loaders/GLTFLoader.js"), import("three"),
        ]);
        const saved = await new GLTFLoader().loadAsync(model);
        const next = new Engine(nextConfig.proportions, nextConfig.wardrobe);
        const face = saved.scene.getObjectByName("head_face");
        if (face instanceof THREE.Mesh && face.material instanceof THREE.MeshStandardMaterial && face.material.map) {
          next.applyFaceTexture(face.material.map, face.material.bumpMap ?? undefined);
        }
        saved.scene.traverse((node) => { if (node instanceof THREE.Mesh) node.geometry.dispose(); });
        setEngine(next); setModelUrl("");
      } else setEngine(null);
    });
  }
  async function upload(file: File | undefined, kind: "models" | "photos") {
    if (!file) return;
    await run(async () => {
      if (kind === "models") await validateAvatarFile(file);
      else if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 50 * 1024 * 1024) throw new Error("Choose a JPG, PNG or WebP photo smaller than 50 MB.");
      const ext = kind === "models" ? "glb" : file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
      const path = `${kind}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("avatar-studio").upload(path, file, { contentType: kind === "models" ? "model/gltf-binary" : file.type });
      if (error) throw error;
      const url = await signed(path);
      if (kind === "models") { setEngine(null); setModelPath(path); setModelUrl(url); setConfig({ ...defaultAvatarConfig(), source: "uploaded" }); }
      else { setPhotoPath(path); setPhotoUrl(url); }
      setMessage(kind === "models" ? "Model uploaded. Save the outfit to keep its settings." : "Private reference photo uploaded.");
    });
  }
  async function persist() {
    let path = modelPath;
    if (engine) {
      const blob = await engine.exportGLB();
      path = `models/${crypto.randomUUID()}.glb`;
      const { error } = await supabase.storage.from("avatar-studio").upload(path, blob, { contentType: "model/gltf-binary" });
      if (error) throw error;
      setModelPath(path);
    }
    const saved = await saveProject({ data: { id, name, model_path: path, photo_path: photoPath, config } });
    setId(saved.id);
    await qc.invalidateQueries({ queryKey: ["avatar-projects"] });
    return saved;
  }
  async function generate() {
    await run(async () => {
      const { AvatarEngine: Engine } = await import("@/engine/AvatarEngine");
      const next = new Engine(config.proportions, config.wardrobe);
      setEngine(next); setModelUrl(""); setModelPath(null);
      setConfig((prev) => ({ ...prev, source: "generated" }));
      setMessage("Procedural avatar generated.");
    });
  }
  async function scanPhoto() {
    if (!engine || !photoPath) return;
    await run(async () => {
      if (!scanner.current) {
        const { PhotoTo3DScanner: Scanner } = await import("@/engine/PhotoTo3DScanner");
        scanner.current = new Scanner();
      }
      const response = await fetch(await signed(photoPath));
      if (!response.ok) throw new Error("Could not load the private reference photo.");
      const blob = await response.blob();
      const result = await scanner.current.scanAndApplyToAvatar(new File([blob], "reference-photo", { type: blob.type }), engine);
      setConfig((prev) => ({ ...prev, proportions: { ...prev.proportions, ...result.proportions }, scan: { faceLandmarksCount: result.faceLandmarksCount, bodyDetected: result.bodyDetected } }));
      setMessage(`${result.faceLandmarksCount} face landmarks detected. Photo texture applied to the procedural avatar.`);
    });
  }
  async function download() {
    const fn = exporter.current;
    if (!fn) return;
    await run(async () => {
      const blob = await fn();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = "jesper.glb"; anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("jesper.glb exported.");
    });
  }
  return (
    <section className="mt-10 border-y border-border py-8" aria-labelledby="avatar-studio-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs text-muted-foreground">PRIVATE · JESPER JACOBI</p><h2 id="avatar-studio-title" className="mt-1 text-2xl">Avatar Studio</h2></div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={download} disabled={busy || !ready}><Download />Export GLB</Button>
          <Button variant="outline" disabled={busy} onClick={() => run(async () => { await persist(); setMessage("Outfit saved to the database."); })}><Save />Save outfit</Button>
          <Button disabled={busy || !ready} onClick={() => run(async () => { const saved = await persist(); await publishProject({ data: { id: saved.id } }); await qc.invalidateQueries({ queryKey: ["showroom"] }); setMessage("Saved model and outfit are now selected for the homepage."); })}><Globe />Use on homepage</Button>
        </div>
      </div>
      {message && <p role={failed ? "alert" : "status"} className={`mt-4 text-sm ${failed ? "text-destructive" : "text-primary"}`}>{message}</p>}
      {projects.error && <p role="alert" className="mt-4 text-sm text-destructive">Could not load saved outfits. {projects.error.message}</p>}
      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="space-y-6">
          <div className="space-y-3">
            <label htmlFor="avatar-name" className="text-sm">Outfit name</label>
            <input id="avatar-name" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} disabled={busy} />
            <Button variant="outline" className="w-full" disabled={busy} onClick={() => modelInput.current?.click()}><Upload />Upload GLB</Button>
            <Button variant="secondary" className="w-full" disabled={busy} onClick={generate}>Generate avatar</Button>
            <input ref={modelInput} type="file" accept=".glb" aria-label="Upload avatar model" className="hidden" onChange={(e) => { void upload(e.target.files?.[0], "models"); e.target.value = ""; }} />
          </div>
          <div className="space-y-3 border-t border-border pt-5">
            <h3 className="text-sm">Private reference photo</h3>
            {photoUrl && <img src={photoUrl} alt="Private avatar reference" className="aspect-square w-full rounded-md object-cover" />}
            <Button variant="outline" className="w-full" disabled={busy} onClick={() => photoInput.current?.click()}><Upload />Upload photo</Button>
            <input ref={photoInput} type="file" accept="image/png,image/jpeg,image/webp" aria-label="Upload reference photo" className="hidden" onChange={(e) => { void upload(e.target.files?.[0], "photos"); e.target.value = ""; }} />
            <Button variant="secondary" className="w-full" disabled={busy || !engine || !photoPath} onClick={scanPhoto}>Scan photo</Button>
            {config.scan && <p className="text-xs text-muted-foreground">{config.scan.faceLandmarksCount} face landmarks · {config.scan.bodyDetected ? "body detected" : "face only"}</p>}
          </div>
          <div className="space-y-3 border-t border-border pt-5">
            <h3 className="text-sm">Body proportions</h3>
            {([
              { key: "height", label: "Height", min: 0.88, max: 1.12 },
              { key: "shoulders", label: "Shoulders", min: 0.88, max: 1.22 },
              { key: "torso", label: "Torso", min: 0.88, max: 1.2 },
              { key: "headScale", label: "Head", min: 0.9, max: 1.12 },
            ] as const).map(({ key, label, min, max }) => <label key={key} className="block text-xs"><span className="flex justify-between"><span>{label}</span><span>{Math.round(config.proportions[key] * 100)}%</span></span><input aria-label={label} type="range" min={min} max={max} step={0.01} value={config.proportions[key]} disabled={busy || !engine} className="mt-2 w-full accent-primary" onChange={(e) => setConfig((prev) => ({ ...prev, proportions: { ...prev.proportions, [key]: Number(e.target.value) } }))} /></label>)}
          </div>
          <div className="space-y-2 border-t border-border pt-5">
            <h3 className="text-sm">Saved outfits</h3>
            {projects.isPending ? <p className="text-xs text-muted-foreground">Loading…</p> : !projects.data?.length ? <p className="text-xs text-muted-foreground">No saved outfits yet.</p> : projects.data.map((project) => <Button key={project.id} variant={id === project.id ? "secondary" : "ghost"} className="h-auto min-h-9 w-full justify-start whitespace-normal text-left" disabled={busy} onClick={() => selectProject(project)}>{project.name}</Button>)}
            <Button variant="outline" className="w-full" disabled={busy} onClick={() => { setId(null); setEngine(null); setName("Jesper Jacobi — New outfit"); setConfig(defaultAvatarConfig()); setModelPath(null); setPhotoPath(null); setModelUrl(""); setPhotoUrl(""); setMessage(""); }}>New outfit</Button>
          </div>
        </div>
        <div className="h-[660px] min-w-0">
          <Suspense fallback={<div className="h-full bg-background" />}>
            <Gallery key={engine ? engine.root.uuid : `${id ?? "new"}:${modelUrl}`} source={generatedModel} modelUrl={modelUrl} title="JESPER JACOBI" edition={name} allowUpload={false} initialConfig={config} onConfigChange={updateConfig} onExportReady={exportReady} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}