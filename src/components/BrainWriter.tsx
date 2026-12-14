import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { generateBrainDraft } from "@/lib/brain-writing.functions";
import { BRAIN_TOPICS, brainTarget, brainPostCategory, type BrainDraft, type BrainTopic } from "@/lib/brain-writing";
import { slugify } from "@/lib/posts";
const field = "mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-primary";

export function BrainWriter() {
 const generate = useServerFn(generateBrainDraft);
 const qc = useQueryClient();
 const [kind, setKind] = useState<"pulse" | "journal">("pulse");
 const [topic, setTopic] = useState<BrainTopic>("MUSIC");
 const [brief, setBrief] = useState("");
 const [draft, setDraft] = useState<BrainDraft | null>(null);
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState("");
 const queue = useQuery({ queryKey: ["brain_pulse_queue"], queryFn: async () => {
   const { data, error } = await supabase.from("brain_pulse_queue").select("id,content,category").is("published_at", null).order("created_at").limit(30);
   if (error) throw error;
   return data;
 } });
 async function create(e: React.FormEvent) {
   e.preventDefault(); setBusy(true); setError(""); setDraft(null);
   try { const r = await generate({ data: { kind, topic, brief } }); if (r.draft) setDraft(r.draft); else setError(r.error ?? "Couldn't generate a draft."); }
   catch { setError("Administrator access is required. Sign in again and retry."); }
   finally { setBusy(false); }
 }
 async function save() {
   if (!draft) return;
   setBusy(true);
   const { error } = kind === "pulse"
    ? await supabase.from("brain_pulse_queue").insert({ content: draft.content, category: topic, target_path: brainTarget(topic) })
    : await supabase.from("posts").insert({ title: draft.title, excerpt: draft.excerpt, content: draft.content, category: brainPostCategory(topic), slug: `${slugify(draft.title)}-${crypto.randomUUID().slice(0, 6)}`, published: false });
   setBusy(false);
   if (error) return void toast.error(error.message);
   toast.success(kind === "pulse" ? "Take queued for the two-hour publisher" : "Journal draft saved — edit and publish below");
   setDraft(null); void qc.invalidateQueries({ queryKey: ["brain_pulse_queue"] }); void qc.invalidateQueries({ queryKey: ["admin-posts"] });
 }
 return <div className="mt-6 border-t border-border pt-5">
   <h3 className="font-display font-medium">Write with the brain</h3>
   <p className="mt-1 text-xs text-muted-foreground">Each generation uses AI credits. Review before saving. Approved takes join the existing two-hour publisher; Journal essays stay unpublished until you publish them.</p>
   <form onSubmit={create} className="mt-4 grid gap-3">
     <div className="grid gap-3 sm:grid-cols-2">
       <label className="text-xs text-muted-foreground">Format<select value={kind} disabled={busy || !!draft} onChange={(e) => setKind(e.target.value as "pulse" | "journal")} className={field}><option value="pulse">Live Pulse take</option><option value="journal">Journal essay draft</option></select></label>
       <label className="text-xs text-muted-foreground">Topic<select value={topic} disabled={busy || !!draft} onChange={(e) => setTopic(e.target.value as BrainTopic)} className={field}>{BRAIN_TOPICS.map(t => <option key={t}>{t}</option>)}</select></label>
     </div>
     <label className="text-xs text-muted-foreground">Writing brief<textarea required minLength={5} maxLength={2000} value={brief} onChange={e => setBrief(e.target.value)} className={`${field} min-h-20`} placeholder="What should Jesper's Brain write about?" /></label>
     <button disabled={busy || brief.trim().length < 5} className="w-fit rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">{busy ? "Writing…" : "Generate draft"}</button>
   </form>
   {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
   {draft && <div className="mt-4 grid gap-3 rounded-lg border border-border p-4">
     <label className="text-xs text-muted-foreground">Draft title<input value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} className={field} /></label>
     <label className="text-xs text-muted-foreground">Draft excerpt<textarea value={draft.excerpt} onChange={e => setDraft({ ...draft, excerpt: e.target.value })} className={field} /></label>
     <label className="text-xs text-muted-foreground">Draft content<textarea value={draft.content} onChange={e => setDraft({ ...draft, content: e.target.value })} className={`${field} min-h-56`} /></label>
     <div className="flex gap-3"><button disabled={busy} onClick={() => void save()} className="rounded-full bg-primary px-4 py-2 text-xs text-primary-foreground">{kind === "pulse" ? "Approve & queue take" : "Save unpublished Journal draft"}</button><button onClick={() => setDraft(null)} className="text-xs text-muted-foreground">Discard draft</button></div>
   </div>}
   <h4 className="mt-5 text-xs font-medium tracking-widest">APPROVED TAKES IN QUEUE</h4>
   {queue.data?.length === 0 && <p className="mt-2 text-xs text-muted-foreground">No approved takes yet. The free template publisher continues as usual.</p>}
   {queue.data?.map(t => <div key={t.id} className="mt-2 flex items-start gap-3 rounded-lg border border-border p-3 text-xs"><p className="min-w-0 flex-1"><span className="font-medium">{t.category}</span> · {t.content}</p><button className="text-destructive" onClick={async () => { const { error } = await supabase.from("brain_pulse_queue").delete().eq("id", t.id).is("published_at", null); if (error) toast.error(error.message); void qc.invalidateQueries({ queryKey: ["brain_pulse_queue"] }); }}>Remove</button></div>)}
 </div>;
}
