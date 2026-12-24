import { pageStructuredData } from "@/lib/page-seo";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/Header";
import { CONTACT_TOPICS, sendContact, type ContactTopic } from "@/lib/contact";
import { COLLABORATION_RULES } from "@/lib/principles";

export const Route = createFileRoute("/contact")({
  staticData: { sitemap: true },
  head: () => ({
    scripts: [pageStructuredData("/contact", "Contact", "WebPage")],
    meta: [
      { title: "Contact — Jesper Jacobi" },
      { name: "description", content: "Contact Jesper Jacobi for collaborations, business, music and media inquiries." },
      { property: "og:title", content: "Contact — Jesper Jacobi" },
      { property: "og:description", content: "Contact Jesper Jacobi for collaborations, business, music and media inquiries." },
      { property: "og:url", content: "https://jesperjacobi.com/contact" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/contact" }],
  }),
  component: Contact,
});

function Contact() {
  const [topic, setTopic] = useState<ContactTopic>("collaboration");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setErr(null); setState("sending");
    try {
      await sendContact({ name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), topic, message: String(fd.get("message") ?? "") });
      setState("sent");
    } catch (x) { setErr(x instanceof Error ? x.message : "Something went wrong."); setState("idle"); }
  }

  const input = "w-full rounded-xl hairline bg-card px-4 py-3 text-sm outline-hidden transition focus:border-primary";
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto grid max-w-6xl gap-14 px-6 py-20 lg:grid-cols-[1fr_1.2fr]">
        <div className="reveal">
          <p className="text-[11px] tracking-[0.3em] text-muted-foreground">CONTACT</p>
          <h1 className="mt-4 font-editorial text-5xl md:text-7xl">Let's build something.</h1>
          <p className="mt-6 max-w-md text-muted-foreground">Collaborations, business, music or media — send a note and Jesper will get back to you.</p>
          <section aria-labelledby="rules-heading" className="mt-10 max-w-md border-t border-border pt-8">
            <h2 id="rules-heading" className="text-[11px] tracking-[0.3em] text-muted-foreground">BEFORE YOU WRITE</h2>
            <ol className="mt-5 space-y-3 text-sm text-muted-foreground">
              {COLLABORATION_RULES.map((r, i) => (
                <li key={r} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4"><span className="text-[11px] tracking-[0.2em]">0{i + 1}</span><span>{r}</span></li>
              ))}
            </ol>
          </section>
        </div>
        {state === "sent" ? (
          <div className="rounded-2xl hairline bg-card p-10" role="status">
            <p className="font-editorial text-3xl">Thank you.</p>
            <p className="mt-3 text-muted-foreground">Your message has been received.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-5 rounded-2xl hairline bg-card/50 p-6 md:p-8">
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Topic">
              {CONTACT_TOPICS.map((t) => (
                <button key={t} type="button" role="radio" aria-checked={topic === t} onClick={() => setTopic(t)}
                  className={`rounded-full px-4 py-2 text-[11px] tracking-[0.18em] transition ${topic === t ? "bg-primary text-primary-foreground" : "hairline text-muted-foreground hover:text-foreground"}`}>
                  {t.toUpperCase()}
                </button>
              ))}
            </div>
            <label className="block text-xs tracking-[0.15em] text-muted-foreground">NAME<input name="name" required maxLength={120} className={`${input} mt-2`} /></label>
            <label className="block text-xs tracking-[0.15em] text-muted-foreground">EMAIL<input name="email" type="email" required maxLength={254} className={`${input} mt-2`} /></label>
            <label className="block text-xs tracking-[0.15em] text-muted-foreground">MESSAGE<textarea name="message" required maxLength={4000} rows={6} className={`${input} mt-2`} /></label>
            {err && <p className="text-sm text-destructive" role="alert">{err}</p>}
            <button disabled={state === "sending"} className="w-full rounded-full bg-primary py-3 text-xs font-semibold tracking-[0.2em] text-primary-foreground transition hover:bg-foreground disabled:opacity-60">
              {state === "sending" ? "SENDING…" : "SEND MESSAGE"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
