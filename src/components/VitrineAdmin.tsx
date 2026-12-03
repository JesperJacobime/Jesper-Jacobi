import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getVitrineSettings, saveVitrineSettings, uploadVitrinePortrait, type VitrineLight } from "@/lib/vitrine";

const LIGHTS: { id: VitrineLight; label: string }[] = [
  { id: "white", label: "White" }, { id: "champagne", label: "Platinum" }, { id: "noir", label: "Noir" },
];

export function VitrineAdmin() {
  const [path, setPath] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [light, setLight] = useState<VitrineLight>("white");
  const [depth, setDepth] = useState(26);
  const [life, setLife] = useState(75);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getVitrineSettings().then((s) => {
      if (!s) return;
      setPath(s.portrait_path); setPreview(s.portrait_url); setLight(s.light); setDepth(s.depth); setLife(s.life);
    });
  }, []);

  async function save() {
    setBusy(true);
    try {
      let next = path;
      if (file) next = await uploadVitrinePortrait(file);
      await saveVitrineSettings({ portrait_url: next, light, depth, life });
      setPath(next); setFile(null);
      toast.success("Vitrine saved — visitors now see it");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    } finally { setBusy(false); }
  }

  return (
    <section className="mt-8 rounded-xl border border-neon-cyan/20 bg-card p-5 text-card-foreground">
      <h2 className="font-display text-xl font-black">Vitrine portrait</h2>
      <p className="mt-1 text-sm opacity-60">The photo and light every visitor sees in the glass showcase on the homepage.</p>
      <div className="mt-4 grid gap-5 sm:grid-cols-[160px_minmax(0,1fr)]">
        <div className="aspect-[3/4] overflow-hidden rounded-lg border border-border bg-muted">
          {preview ? <img src={preview} alt="Vitrine portrait" className="h-full w-full object-cover" /> : <p className="p-3 text-xs opacity-60">Default portrait</p>}
        </div>
        <div className="min-w-0 space-y-4 text-sm">
          <label className="block">
            <span className="text-xs tracking-widest opacity-60">PHOTO</span>
            <input aria-label="Vitrine photo" type="file" accept="image/*" className="mt-1 block w-full text-xs" onChange={(e) => {
              const f = e.target.files?.[0] ?? null; setFile(f); if (f) setPreview(URL.createObjectURL(f));
            }} />
          </label>
          {path && <Button variant="ghost" size="sm" onClick={() => { setPath(null); setFile(null); setPreview(null); }}>Use default portrait</Button>}
          <div className="flex gap-2">
            {LIGHTS.map((l) => <Button key={l.id} size="sm" variant={light === l.id ? "secondary" : "ghost"} aria-pressed={light === l.id} onClick={() => setLight(l.id)}>{l.label}</Button>)}
          </div>
          <label className="flex items-center gap-3">Depth<input aria-label="Default depth" type="range" min="0" max="55" value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="accent-primary" /></label>
          <label className="flex items-center gap-3">Life<input aria-label="Default life" type="range" min="0" max="100" value={life} onChange={(e) => setLife(Number(e.target.value))} className="accent-primary" /></label>
          <Button onClick={save} disabled={busy}>{busy ? "Saving…" : "Save vitrine"}</Button>
        </div>
      </div>
    </section>
  );
}
