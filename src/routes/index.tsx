import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Music, Code2, BookOpen, Plane, Tag, User } from "lucide-react";
import worldMap from "@/assets/world-map.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Jesper Jacobi — Music · Media · Tech" },
      { name: "description", content: "Music, stories, code, guides, travel and deals from Jesper Jacobi." },
      { property: "og:title", content: "Jesper Jacobi — Music · Media · Tech" },
      { property: "og:description", content: "Music, stories, code, guides, travel and deals from Jesper Jacobi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAV = ["Home", "Music", "News", "Code", "Guides", "Travel", "Deals", "CV"];

type Tone = "cyan" | "pink" | "amber";
const NODES: { name: string; x: number; y: number; tone: Tone }[] = [
  { name: "København", x: 51.5, y: 22.5, tone: "cyan" },
  { name: "Berlin", x: 52.3, y: 25, tone: "cyan" },
  { name: "Ibiza", x: 49.8, y: 32, tone: "pink" },
  { name: "New York", x: 28.5, y: 31, tone: "pink" },
  { name: "Los Angeles", x: 16.5, y: 34, tone: "amber" },
  { name: "Tokyo", x: 86.5, y: 33, tone: "pink" },
  { name: "Rio de Janeiro", x: 36.5, y: 64, tone: "amber" },
  { name: "Sydney", x: 89, y: 72, tone: "cyan" },
];
const toneText: Record<Tone, string> = { cyan: "text-neon-cyan border-neon-cyan", pink: "text-neon-pink border-neon-pink", amber: "text-neon-amber border-neon-amber" };
const toneBg: Record<Tone, string> = { cyan: "bg-neon-cyan", pink: "bg-neon-pink", amber: "bg-neon-amber" };

type Cat = "Music" | "Code" | "Guide" | "Travel" | "Deal";
const CATS: { c: Cat; icon: typeof Music }[] = [
  { c: "Music", icon: Music }, { c: "Code", icon: Code2 }, { c: "Guide", icon: BookOpen }, { c: "Travel", icon: Plane }, { c: "Deal", icon: Tag },
];
const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=80`;
const IMG: Record<Cat, string> = {
  Music: U("1675292310383-0f4ef53fa3ab"), Code: U("1618402802758-41b86a26a962"), Guide: U("1594098741133-4b23ad7c3804"),
  Travel: U("1500530855697-b586d89ba3ee"), Deal: U("1607082348824-0a96f2a4b9da"),
};
const FEED: { cat: Cat; title: string; date: string; text: string; badge?: string; code?: string }[] = [
  { cat: "Deal", title: "Splice Sounds — 3 Months Free", date: "Dec 30, 2026", badge: "100% OFF", code: "JESPER3FREE", text: "Three months of the full sample library on me." },
  { cat: "Guide", title: "Building Your First Synth Patch", date: "Aug 15, 2026", badge: "Medium · 40 min", text: "From an init sound to a usable bass patch." },
  { cat: "Travel", title: "Tomorrowland 2026: Field Guide", date: "Jul 21, 2026", text: "Playing and surviving the festival as a producer." },
  { cat: "Music", title: "Neon Cathedral EP", date: "Jul 19, 2026", text: "Gear and inspiration behind the summer release." },
  { cat: "Code", title: "5 Ableton Shortcuts", date: "Jul 15, 2026", text: "Key combos that make sessions faster." },
  { cat: "Deal", title: "Sweetwater — $50 Off", date: "Nov 29, 2026", badge: "USD50 OFF", code: "JACOBI50", text: "On qualifying studio orders over $499." },
  { cat: "Guide", title: "Budget Acoustic Treatment", date: "Aug 15, 2026", badge: "Medium · 120 min", text: "DIY and smart panels for a bedroom studio." },
  { cat: "Travel", title: "Working From Lisbon", date: "Jul 4, 2026", text: "Why Lisbon works for nomad producers." },
  { cat: "Music", title: "AI in Electronic Production", date: "Jul 9, 2026", text: "Stem separation, generative ideas and more." },
  { cat: "Code", title: "The Freeze Track Hack", date: "Jun 30, 2026", text: "Reclaim CPU without losing editability." },
  { cat: "Guide", title: "Organizing Your Sample Library", date: "Aug 15, 2026", badge: "Easy · 60 min", text: "Find the right sound in seconds." },
  { cat: "Music", title: "Hybrid Analog-Digital Rig", date: "Jun 24, 2026", text: "A tour of the new studio setup." },
];

function Index() {
  const [filter, setFilter] = useState<Cat | null>(null);
  const items = filter ? FEED.filter((f) => f.cat === filter) : FEED;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-night-foreground/10 bg-night text-night-foreground">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-8 w-8 place-items-center rounded bg-night-foreground/10 font-display font-black text-neon-cyan">J</div>
            <div>
              <div className="font-display text-sm font-extrabold tracking-[0.2em]">JESPER JACOBI</div>
              <div className="text-[10px] tracking-[0.3em] text-neon-amber">MUSIC · MEDIA · TECH</div>
            </div>
          </div>
          <nav className="hidden items-center gap-7 text-xs font-medium tracking-[0.15em] lg:flex">
            {NAV.map((n, i) => (
              <a key={n} href="#" className={i === 0 ? "border-b-2 border-neon-cyan pb-1" : "opacity-60 hover:opacity-100"}>{n.toUpperCase()}</a>
            ))}
            <button className="ml-2 flex items-center gap-2 rounded-full border border-night-foreground/30 px-4 py-2 hover:border-neon-cyan">
              <User className="h-3.5 w-3.5" /> LOGIN
            </button>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden bg-night">
        <div className="relative mx-auto aspect-[2/1] max-h-[720px] w-full">
          <img src={worldMap} alt="World map" width={1920} height={960} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute left-6 top-6 flex gap-2 font-display text-[11px] font-extrabold tracking-widest">
            <span className="rounded border border-neon-cyan px-2 py-1 text-neon-cyan">// WORLD_MAP</span>
            <span className="rounded border border-neon-pink px-2 py-1 text-neon-pink">{NODES.length} NODES</span>
          </div>
          {NODES.map((n) => (
            <div key={n.name} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
              <div className="relative grid place-items-center">
                <span className={`absolute h-12 w-12 rounded-full border-2 animate-ring ${toneText[n.tone]}`} />
                <span className={`h-4 w-4 rounded-full border-2 border-night-foreground ${toneBg[n.tone]}`} />
              </div>
              <div className={`absolute left-1/2 top-5 -translate-x-1/2 whitespace-nowrap rounded-md border-2 bg-night px-3 py-1 font-display text-xs font-extrabold tracking-widest text-night-foreground md:text-base ${toneText[n.tone].split(" ")[1]}`}>
                {n.name.toUpperCase()}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-xs font-semibold tracking-[0.25em] text-neon-cyan">THE FEED</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-md">
            <h2 className="text-4xl font-black">Everything, All At Once</h2>
            <p className="mt-3 text-sm text-muted-foreground">A living mosaic of music, stories, code, guides, travel and deals.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATS.map(({ c, icon: Icon }) => (
              <button key={c} onClick={() => setFilter(filter === c ? null : c)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold tracking-widest transition ${filter === c ? "border-foreground bg-foreground text-background" : "border-border bg-card hover:border-foreground"}`}>
                <Icon className="h-3 w-3" /> {c.toUpperCase()} · {FEED.filter((f) => f.cat === c).length}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((f) => (
            <article key={f.title} className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src={IMG[f.cat]} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                <span className="absolute left-3 top-3 rounded-full bg-neon-pink px-2.5 py-0.5 text-[10px] font-semibold tracking-widest text-night-foreground">{f.cat.toUpperCase()}</span>
                {f.badge && <span className="absolute right-3 top-3 rounded-full bg-card px-2.5 py-0.5 text-[10px] font-semibold">{f.badge}</span>}
              </div>
              <div className="p-4">
                <p className="text-[11px] text-muted-foreground">{f.date}</p>
                <h3 className="mt-1 font-bold leading-snug">{f.title}</h3>
                {f.code && <p className="mt-2 inline-block rounded border border-dashed border-neon-cyan px-2 py-0.5 font-mono text-xs">Code: {f.code}</p>}
                <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
                <span className="mt-3 inline-block text-xs font-semibold text-neon-cyan">{f.cat === "Deal" ? "Visit →" : "View →"}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="bg-night py-10 text-center text-xs tracking-widest text-night-foreground/60">
        © 2026 JESPER JACOBI · MUSIC · MEDIA · TECH
      </footer>
    </div>
  );
}
