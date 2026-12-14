import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

import { BrainWriter } from "@/components/BrainWriter";

type Entry = { id: string; topic: string; title: string; content: string; active: boolean; sort_order: number };
const EMPTY = { topic: "Views", title: "", content: "" };
const field = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-primary";

async function listEntries(): Promise<Entry[]> {
  const { data, error } = await supabase.from("brain_entries").select("id,topic,title,content,active,sort_order").order("sort_order").order("created_at");
  if (error) throw error;
  return data;
}

/** Admin editor for the knowledge Jesper's Brain answers from (RLS: admins only). */
export function BrainAdmin() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["brain_entries"], queryFn: listEntries });
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const list = q.data ?? [];
  const refresh = () => qc.invalidateQueries({ queryKey: ["brain_entries"] });

  function open(entry: Entry | null) {
    setEditing(entry ? entry.id : "new");
    setForm(entry ? { topic: entry.topic, title: entry.title, content: entry.content } : EMPTY);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const values = { topic: form.topic.trim(), title: form.title.trim(), content: form.content.trim() };
    const { error } = editing === "new"
      ? await supabase.from("brain_entries").insert({ ...values, sort_order: (list.at(-1)?.sort_order ?? 0) + 10 })
      : await supabase.from("brain_entries").update({ ...values, updated_at: new Date().toISOString() }).eq("id", editing ?? "");
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success("Brain updated");
    setEditing(null);
    void refresh();
  }
  async function toggle(entry: Entry) {
    const { error } = await supabase.from("brain_entries").update({ active: !entry.active }).eq("id", entry.id);
    if (error) toast.error(error.message);
    void refresh();
  }
  async function remove(entry: Entry) {
    if (!confirm(`Delete “${entry.title}” from the brain?`)) return;
    const { error } = await supabase.from("brain_entries").delete().eq("id", entry.id);
    if (error) toast.error(error.message);
    void refresh();
  }

  return (
    <section className="mt-8 rounded-xl border border-border bg-card p-5 text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-medium">Jesper's Brain</h2>
          <p className="mt-1 max-w-xl text-xs text-muted-foreground">Everything the AI chat on Live knows about you. It answers only from active entries, your published Journal essays and the latest Live Pulse takes.</p>
        </div>
        <button type="button" onClick={() => open(null)} className="rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90">+ New entry</button>
      </div>
      {editing && (
        <form onSubmit={save} className="mt-5 grid gap-3 rounded-lg border border-border p-4">
          <div className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
            <label className="text-xs text-muted-foreground">Topic<input className={`${field} mt-1`} required maxLength={40} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} /></label>
            <label className="text-xs text-muted-foreground">Title<input className={`${field} mt-1`} required maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          </div>
          <label className="text-xs text-muted-foreground">What the brain should know<textarea className={`${field} mt-1 min-h-32`} required maxLength={4000} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></label>
          <div className="flex gap-2 text-xs">
            <button disabled={busy} className="rounded-full bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50">{busy ? "Saving…" : "Save entry"}</button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-border px-4 py-2">Cancel</button>
          </div>
        </form>
      )}
      <div className="mt-5 divide-y divide-border">
        {q.isPending && <p className="py-3 text-sm text-muted-foreground">Loading…</p>}
        {q.isError && <p className="py-3 text-sm text-destructive">Couldn't load the brain entries.</p>}
        {list.map((entry) => (
          <div key={entry.id} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
            <div className={`min-w-0 ${entry.active ? "" : "opacity-50"}`}>
              <p className="text-[11px] tracking-[0.2em] text-muted-foreground">{entry.topic.toUpperCase()}{entry.active ? "" : " · OFF"}</p>
              <p className="mt-1 text-sm font-medium">{entry.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{entry.content}</p>
            </div>
            <div className="flex gap-2 text-xs">
              <button type="button" onClick={() => void toggle(entry)} className="rounded-full border border-border px-3 py-1 hover:border-primary">{entry.active ? "Turn off" : "Turn on"}</button>
              <button type="button" onClick={() => open(entry)} className="rounded-full border border-border px-3 py-1 hover:border-primary">Edit</button>
              <button type="button" onClick={() => void remove(entry)} className="rounded-full border border-border px-3 py-1 text-destructive hover:border-destructive">Delete</button>
            </div>
          </div>
        ))}
      </div>
      <BrainWriter />
    </section>
  );
}
