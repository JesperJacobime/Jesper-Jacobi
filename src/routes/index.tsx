import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Music, Code2, BookOpen, Plane, Tag, ChevronLeft, ChevronRight } from "lucide-react";
import { Header } from "@/components/Header";
import { FeedCard } from "@/components/FeedCard";
import { FEED, type Cat } from "@/lib/feed";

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

const CATS: { c: Cat; icon: typeof Music }[] = [
  { c: "Music", icon: Music },
  { c: "Code", icon: Code2 },
  { c: "Guide", icon: BookOpen },
  { c: "Travel", icon: Plane },
  { c: "Deal", icon: Tag },
];

const U = (id: string, w = 1920) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const SLIDES = [
  { img: U("1511671782779-c97d3d27a1d4"), kicker: "NEW MUSIC", title: "Neon Cathedral EP", text: "Four tracks of progressive house, out this summer." },
  { img: U("1511497584788-876760111969"), kicker: "TRAVEL", title: "Tomorrowland 2026", text: "A producer's field guide to the festival." },
  { img: U("1618402802758-41b86a26a962"), kicker: "HACK", title: "Studio Hacks", text: "Shortcuts and tricks that cut session time in half." },
];

function HeroSlider() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative h-[70vh] min-h-[420px] overflow-hidden bg-night text-night-foreground">
      {SLIDES.map((s, n) => (
        <div key={s.title} className={`absolute inset-0 transition-opacity duration-700 ${n === i ? "opacity-100" : "opacity-0"}`}>
          <img src={s.img} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" />
          <div className="absolute inset-0 flex items-end">
            <div className="mx-auto w-full max-w-6xl px-6 pb-20">
              <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">{s.kicker}</p>
              <h1 className="mt-3 max-w-2xl font-display text-4xl font-black md:text-6xl">{s.title}</h1>
              <p className="mt-4 max-w-lg text-sm opacity-80 md:text-base">{s.text}</p>
            </div>
          </div>
        </div>
      ))}
      <button onClick={() => setI((i - 1 + SLIDES.length) % SLIDES.length)} aria-label="Previous slide"
        className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-night-foreground/30 p-2 hover:border-neon-cyan hover:text-neon-cyan">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button onClick={() => setI((i + 1) % SLIDES.length)} aria-label="Next slide"
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-night-foreground/30 p-2 hover:border-neon-cyan hover:text-neon-cyan">
        <ChevronRight className="h-5 w-5" />
      </button>
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
        {SLIDES.map((s, n) => (
          <button key={s.title} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`}
            className={`h-1.5 rounded-full transition-all ${n === i ? "w-8 bg-neon-cyan" : "w-3 bg-night-foreground/40"}`} />
        ))}
      </div>
    </section>
  );
}

function Index() {
  const [filter, setFilter] = useState<Cat | null>(null);
  const items = filter ? FEED.filter((f) => f.cat === filter) : FEED;

  return (
    <div className="min-h-screen">
      <Header />
      <HeroSlider />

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
          {items.map((f) => <FeedCard key={f.title} f={f} />)}
        </div>
      </section>

      <footer className="bg-night py-10 text-center text-xs tracking-widest text-night-foreground/60">
        © 2026 JESPER JACOBI · MUSIC · MEDIA · TECH
      </footer>
    </div>
  );
}
