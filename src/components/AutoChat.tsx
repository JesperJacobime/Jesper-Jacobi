import { useEffect, useRef, useState } from "react";
import { sendChat, TYPING_MS } from "@/lib/auto-engine";

type Msg = { role: "user" | "bot"; content: string };

export function AutoChat() {
  const [conv, setConv] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "bot", content: "Hej! 👋 Skriv en besked — fx om musik, booking eller rejser." }]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let id = sessionStorage.getItem("jj-conv");
    if (!id) { id = crypto.randomUUID(); sessionStorage.setItem("jj-conv", id); }
    setConv(id);
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [msgs, typing]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t || !conv || typing) return;
    setText("");
    setMsgs((m) => [...m, { role: "user", content: t }]);
    setTyping(true);
    await new Promise((r) => setTimeout(r, TYPING_MS));
    try {
      const reply = await sendChat(conv, t);
      setMsgs((m) => [...m, { role: "bot", content: reply }]);
    } catch {
      setMsgs((m) => [...m, { role: "bot", content: "Ups, beskeden gik ikke igennem. Prøv igen." }]);
    }
    setTyping(false);
  }

  return (
    <div className="flex h-[520px] flex-col rounded-xl border border-neon-cyan/25 bg-card text-card-foreground">
      <p className="border-b border-neon-cyan/20 px-4 py-3 font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">AUTO-CHAT</p>
      <div className="flex-1 space-y-2 overflow-y-auto p-4 text-sm">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-lg bg-neon-cyan px-3 py-2 text-night" : "max-w-[85%] rounded-lg bg-night px-3 py-2 text-night-foreground"}>{m.content}</div>
        ))}
        {typing && <div className="max-w-[85%] animate-pulse rounded-lg bg-night px-3 py-2 text-xs text-muted-foreground">skriver...</div>}
        <div ref={end} />
      </div>
      <form onSubmit={submit} className="flex gap-2 border-t border-neon-cyan/20 p-3">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Skriv en besked…" aria-label="Chat message" className="min-w-0 flex-1 rounded-md border border-neon-cyan/25 bg-night px-3 py-2 text-sm text-night-foreground outline-none focus:border-neon-cyan" />
        <button disabled={typing} className="rounded-md bg-neon-cyan px-3 text-sm font-bold text-night disabled:opacity-50">Send</button>
      </form>
    </div>
  );
}
