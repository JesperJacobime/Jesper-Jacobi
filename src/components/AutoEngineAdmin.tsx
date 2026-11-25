import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { postNow } from "@/lib/auto-engine";

const input = "w-full rounded-md border border-neon-cyan/25 bg-night px-3 py-2 text-sm text-night-foreground outline-none focus:border-neon-cyan";

export function AutoEngineAdmin() {
  const qc = useQueryClient();
  const templates = useQuery({ queryKey: ["auto_templates"], queryFn: async () => (await supabase.from("auto_feed_templates").select("*").order("times_used")).data ?? [] });
  const rules = useQuery({ queryKey: ["auto_rules"], queryFn: async () => (await supabase.from("auto_chat_rules").select("*")).data ?? [] });
  const [t, setT] = useState({ title: "", content: "" });
  const [r, setR] = useState({ keywords: "", reply: "" });

  async function addTemplate(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("auto_feed_templates").insert({ title: t.title, content: t.content });
    if (error) return void toast.error(error.message);
    setT({ title: "", content: "" }); toast.success("Skabelon tilføjet"); qc.invalidateQueries({ queryKey: ["auto_templates"] });
  }
  async function addRule(e: React.FormEvent) {
    e.preventDefault();
    const keywords = r.keywords.split(",").map((k) => k.trim().toLowerCase()).filter(Boolean);
    const { error } = await supabase.from("auto_chat_rules").insert({ keywords, reply_text: r.reply });
    if (error) return void toast.error(error.message);
    setR({ keywords: "", reply: "" }); toast.success("Regel tilføjet"); qc.invalidateQueries({ queryKey: ["auto_rules"] });
  }
  async function del(table: "auto_feed_templates" | "auto_chat_rules", id: string, key: string) {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return void toast.error(error.message);
    qc.invalidateQueries({ queryKey: [key] });
  }
  async function now() {
    try { await postNow(); toast.success("Opslag udgivet på Live Feed"); qc.invalidateQueries({ queryKey: ["auto_templates"] }); qc.invalidateQueries({ queryKey: ["feed_posts"] }); }
    catch (e) { toast.error((e as Error).message); }
  }

  return (
    <section className="mt-10 rounded-xl border border-neon-cyan/20 bg-card p-6 text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-black">Auto-Feed & Auto-Chat</h2>
        <div className="flex gap-3 text-xs">
          <a href="/live" target="_blank" rel="noreferrer" className="self-center opacity-70 hover:opacity-100">View live ↗</a>
          <button onClick={now} className="rounded-full bg-neon-cyan px-4 py-2 font-bold text-night hover:bg-neon-pink hover:text-night-foreground">Post nu</button>
        </div>
      </div>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div>
          <p className="text-xs tracking-widest opacity-60">SKABELONER</p>
          <form onSubmit={addTemplate} className="mt-3 space-y-2">
            <input required className={input} placeholder="Titel" value={t.title} onChange={(e) => setT({ ...t, title: e.target.value })} />
            <textarea required className={input} rows={3} placeholder="Indhold" value={t.content} onChange={(e) => setT({ ...t, content: e.target.value })} />
            <button className="rounded-md bg-neon-cyan px-3 py-1.5 text-sm font-bold text-night">Tilføj skabelon</button>
          </form>
          <ul className="mt-4 space-y-2 text-sm">
            {templates.data?.map((x) => (
              <li key={x.id} className="flex justify-between gap-2 rounded-md bg-night px-3 py-2 text-night-foreground">
                <span>{x.title} <span className="opacity-50">· brugt {x.times_used}×</span></span>
                <button onClick={() => del("auto_feed_templates", x.id, "auto_templates")} className="text-neon-pink">Slet</button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs tracking-widest opacity-60">CHAT-REGLER</p>
          <form onSubmit={addRule} className="mt-3 space-y-2">
            <input required className={input} placeholder="Nøgleord, adskilt med komma" value={r.keywords} onChange={(e) => setR({ ...r, keywords: e.target.value })} />
            <textarea required className={input} rows={3} placeholder="Svar" value={r.reply} onChange={(e) => setR({ ...r, reply: e.target.value })} />
            <button className="rounded-md bg-neon-cyan px-3 py-1.5 text-sm font-bold text-night">Tilføj regel</button>
          </form>
          <ul className="mt-4 space-y-2 text-sm">
            {rules.data?.map((x) => (
              <li key={x.id} className="flex justify-between gap-2 rounded-md bg-night px-3 py-2 text-night-foreground">
                <span><span className="text-neon-cyan">{x.keywords.join(", ")}</span> → {x.reply_text}</span>
                <button onClick={() => del("auto_chat_rules", x.id, "auto_rules")} className="text-neon-pink">Slet</button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
