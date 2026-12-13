import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Brain, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSessionUser } from "@/hooks/use-session";
import { VisitorSignIn } from "@/components/VisitorSignIn";
import { askBrain } from "@/lib/brain.functions";
import { BRAIN_QUESTION_MAX, type BrainMessage } from "@/lib/brain";

const STARTERS = ["What is Jesper working on right now?", "What does he think about streaming?", "How did he start out?"];

async function loadHistory(userId: string): Promise<BrainMessage[]> {
  const { data, error } = await supabase.from("brain_messages").select("id,role,content,created_at")
    .eq("user_id", userId).order("created_at", { ascending: false }).limit(30);
  if (error) throw error;
  return (data as BrainMessage[]).reverse();
}

/** AI chat that answers in Jesper Jacobi's voice from the admin-managed brain entries. */
export function BrainChat() {
  const user = useSessionUser();
  const ask = useServerFn(askBrain);
  const qc = useQueryClient();
  const key = ["brain_messages", user?.id ?? "none"];
  const history = useQuery({ queryKey: key, queryFn: () => loadHistory(user!.id), enabled: !!user });
  const [text, setText] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const msgs = user ? history.data ?? [] : [];

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [msgs.length, pending]);

  async function send(question: string) {
    const q = question.trim();
    if (q.length < 2 || pending !== null || !user) return;
    setText("");
    setError("");
    setPending(q);
    try {
      const r = await ask({ data: { question: q } });
      if (r.error) setError(r.error);
    } catch {
      setError("Something went wrong. Please sign in again and retry.");
    } finally {
      await qc.invalidateQueries({ queryKey: key });
      setPending(null);
    }
  }

  return (
    <section aria-label="Jesper's Brain" className="flex h-[560px] min-w-0 flex-col rounded-xl hairline bg-card text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 className="flex items-center gap-2 text-[11px] font-medium tracking-[0.25em] text-foreground"><Brain className="size-4" /> JESPER'S BRAIN</h2>
        <VisitorSignIn reason="Sign in to ask Jesper's Brain — an AI that answers from Jesper Jacobi's own knowledge and views." />
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
        <p className="text-xs leading-relaxed text-muted-foreground">An AI built on Jesper Jacobi's story, views and latest takes. It answers in his voice, but it is not Jesper himself.</p>
        {user === null && <p className="rounded-lg bg-background px-3 py-2 text-muted-foreground">Sign in to ask a question.</p>}
        {user && msgs.length === 0 && pending === null && !history.isPending && (
          <div className="grid gap-2">
            {STARTERS.map((s) => <button key={s} type="button" onClick={() => void send(s)} className="rounded-lg hairline px-3 py-2 text-left text-muted-foreground transition-colors hover:border-primary hover:text-foreground">{s}</button>)}
          </div>
        )}
        {msgs.map((m) => (
          <p key={m.id} className={m.role === "user" ? "ml-auto w-fit max-w-[85%] whitespace-pre-line break-words rounded-lg bg-primary px-3 py-2 text-primary-foreground" : "max-w-[90%] whitespace-pre-line break-words rounded-lg bg-background px-3 py-2 leading-relaxed"}>{m.content}</p>
        ))}
        {pending !== null && <>
          <p className="ml-auto w-fit max-w-[85%] whitespace-pre-line break-words rounded-lg bg-primary px-3 py-2 text-primary-foreground">{pending}</p>
          <p role="status" className="w-fit rounded-lg bg-background px-3 py-2 text-xs text-muted-foreground motion-safe:animate-pulse">Thinking…</p>
        </>}
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); void send(text); }} className="flex gap-2 border-t border-border p-3">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={BRAIN_QUESTION_MAX} disabled={!user} placeholder={user ? "Ask Jesper's Brain…" : "Sign in to ask"} aria-label="Question for Jesper's Brain" className="min-w-0 flex-1 rounded-full hairline bg-background px-4 py-2 text-sm outline-hidden focus:border-primary disabled:opacity-50" />
        <button disabled={!user || pending !== null || text.trim().length < 2} aria-label="Send question" className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"><Send className="size-4" /></button>
      </form>
    </section>
  );
}
