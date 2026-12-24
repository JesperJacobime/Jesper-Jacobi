import { pageStructuredData } from "@/lib/page-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/Header";
import { FeedCard } from "@/components/FeedCard";
import { HackConsole } from "@/components/HackConsole";
import { FEED } from "@/lib/feed";

export const Route = createFileRoute("/hack")({
  staticData: { sitemap: true },
  head: () => ({
    scripts: [pageStructuredData("/hack", "Hack", "CollectionPage")],
    meta: [
      { title: "Code, Security & Studio Hacks — Jesper Jacobi" },
      { name: "description", content: "Live terminal, code snippets, security basics, DAW shortcuts and studio workflow hacks from producer and coder Jesper Jacobi." },
      { property: "og:title", content: "Code, Security & Studio Hacks — Jesper Jacobi" },
      { property: "og:description", content: "Live terminal, code snippets, security basics, DAW shortcuts and studio workflow hacks from producer and coder Jesper Jacobi." },
      { property: "og:url", content: "https://jesperjacobi.com/hack" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/hack" }],
  }),
  component: HackPage,
});

const HACK_CATS = ["AI Tools", "Digital Hacks", "Coding", "API & Integrations", "Automation", "Tutorials", "Tech Discoveries", "AI & Music"];

function HackPage() {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const items = FEED.filter((f) => (f.cat === "Code" || f.cat === "Guide") && (!term || `${f.title} ${f.text}`.toLowerCase().includes(term)));
  return (
    <div className="min-h-screen">
      <Header />
      <HackConsole />
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">HACK · EXPLORE. EXPERIMENT. INNOVATE.</p>
        <h1 className="reveal mt-4 max-w-3xl font-editorial text-5xl md:text-6xl">Digital hacks, AI tools & practical code.</h1>
        <p className="mt-6 max-w-2xl text-muted-foreground">Practical tips from Jesper Jacobi's own setup: small scripts that automate studio chores, DAW shortcuts, AI experiments and security basics. Try the terminal above, then dig into the guides below.</p>
        <div className="mt-8 flex flex-wrap gap-2" aria-label="Topics">
          {HACK_CATS.map((c) => <span key={c} className="rounded-full hairline px-3 py-1.5 text-[11px] tracking-widest text-muted-foreground">{c.toUpperCase()}</span>)}
        </div>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search hacks & guides" aria-label="Search hacks and guides" className="mt-8 w-full max-w-md rounded-full hairline bg-card px-5 py-3 text-sm outline-hidden focus:border-primary" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => <FeedCard key={f.title} f={f} />)}
        </div>
        {items.length === 0 && <p className="mt-10 text-muted-foreground">Nothing matches that search yet.</p>}
        <nav aria-label="More in Hack" className="mt-16 border-t border-border pt-10">
          <p className="text-[11px] tracking-[0.3em] text-muted-foreground">MORE IN HACK</p>
          <Link to="/travel" className="group mt-6 flex max-w-xl items-center justify-between gap-6 rounded-2xl hairline bg-card p-7 transition hover:bg-background">
            <span className="min-w-0"><span className="block font-display text-lg font-semibold">Travel hacking</span><span className="mt-1 block text-sm text-muted-foreground">Hotel finder, loyalty tricks and travel guides.</span></span>
            <span aria-hidden="true" className="shrink-0 text-muted-foreground transition group-hover:text-foreground">→</span>
          </Link>
        </nav>
      </section>
    </div>
  );
}
