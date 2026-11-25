import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Music, Code2, BookOpen, Plane, Tag, ChevronLeft, ChevronRight, Gamepad2, ArrowRight } from "lucide-react";
import { Header } from "@/components/Header";
import { FeedCard } from "@/components/FeedCard";
import { FEED, type Cat } from "@/lib/feed";
import { LiveBox } from "@/components/LiveBox";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Jesper Jacobi — Electronic & Cyberpunk Music" },
      { name: "description", content: "Explore music by Jesper Jacobi, from electronic sounds to cyberpunk music, plus studio hacks, travel stories and arcade games." },
      { property: "og:title", content: "Jesper Jacobi — Electronic & Cyberpunk Music" },
      { property: "og:description", content: "Explore music by Jesper Jacobi, from electronic sounds to cyberpunk music, plus studio hacks, travel stories and arcade games." },
      { property: "og:url", content: "https://jesperjacobi.com/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&h=630&q=80" },
      { name: "twitter:image", content: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&h=630&q=80" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/" }],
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

type To = "/music" | "/travel" | "/hack" | "/game" | "/jesper-jacobi";
const SLIDES: { img: string; kicker: string; title: string; text: string; cta: string; to: To }[] = [
  { img: U("1511671782779-c97d3d27a1d4"), kicker: "NEW MUSIC", title: "Jesper Jacobi", text: "Electronic sounds, cyberpunk music and stories from the studio. Listen on Spotify.", cta: "Listen now", to: "/music" },
  { img: U("1511497584788-876760111969"), kicker: "TRAVEL", title: "Tomorrowland 2026", text: "A producer's field guide to the festival.", cta: "Read the guide", to: "/travel" },
  { img: U("1618402802758-41b86a26a962"), kicker: "HACK", title: "Studio Hacks", text: "Shortcuts and tricks that cut session time in half.", cta: "Open the terminal", to: "/hack" },
  { img: U("1550745165-9bc0b252726f"), kicker: "ARCADE", title: "Beat Catcher", text: "Catch the beats, dodge the glitches, beat your high score.", cta: "Play now", to: "/game" },
];

const CAT_TO: Record<Cat, To> = { Music: "/music", Code: "/hack", Guide: "/travel", Travel: "/travel", Deal: "/travel" };

const PILLARS: { icon: typeof Music; title: string; text: string; to: To }[] = [
  { icon: Music, title: "Producer & DJ", text: "New beats, releases and live sets.", to: "/music" },
  { icon: Code2, title: "Tech & Hacks", text: "Scripts, terminal tricks and code.", to: "/hack" },
  { icon: Plane, title: "Travel & Guides", text: "Festivals, hotels and city guides.", to: "/travel" },
  { icon: Gamepad2, title: "Cyber Arcade", text: "Mini-games and high scores.", to: "/game" },
];

function HeroSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [x0, setX0] = useState<number | null>(null);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <section onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => setX0(e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => { const x = e.changedTouches[0]?.clientX; if (x0 !== null && x !== undefined && Math.abs(x - x0) > 40) setI((v) => (v + (x < x0 ? 1 : -1) + SLIDES.length) % SLIDES.length); setX0(null); }}
      className="relative h-[70vh] min-h-[420px] overflow-hidden bg-night text-night-foreground">
      {SLIDES.map((s, n) => (
        <div key={s.title} aria-hidden={n !== i} className={`absolute inset-0 transition-opacity duration-700 ${n === i ? "opacity-100" : "pointer-events-none opacity-0"}`}>
          <img src={s.img} alt="" loading={n === 0 ? "eager" : "lazy"} fetchPriority={n === 0 ? "high" : "low"} className="absolute inset-0 h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" />
          <div className="absolute inset-0 flex items-end">
            <div className="mx-auto w-full max-w-6xl px-6 pb-20">
              <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">{s.kicker}</p>
              {n === 0 ? <h1 className="mt-3 max-w-2xl font-display text-4xl font-black md:text-6xl">{s.title}</h1> : <h2 className="mt-3 max-w-2xl font-display text-4xl font-black md:text-6xl">{s.title}</h2>}
              <p className="mt-4 max-w-lg text-sm opacity-80 md:text-base">{s.text}</p>
              <Link to={s.to} tabIndex={n === i ? 0 : -1}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-neon-cyan px-5 py-2.5 text-sm font-bold text-night transition hover:bg-neon-pink hover:text-night-foreground">
                {s.cta} <ArrowRight className="h-4 w-4" />
              </Link>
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

      <section className="border-b border-border bg-night text-night-foreground">
        <div className="mx-auto grid max-w-6xl gap-4 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, text, to }) => (
            <Link key={title} to={to}
              className="group rounded-xl border border-night-foreground/15 p-5 transition hover:-translate-y-1 hover:border-neon-cyan">
              <Icon className="h-6 w-6 text-neon-cyan" />
              <h2 className="mt-3 font-display text-lg font-black">{title}</h2>
              <p className="mt-1 text-sm opacity-70">{text}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-neon-pink">Explore <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pt-16">
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-neon-cyan/30 bg-night p-6 text-night-foreground shadow-[0_0_40px_-15px_var(--neon-cyan)] md:flex-row md:items-center md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-neon-cyan"><span aria-hidden className="flex h-4 items-end gap-0.5">{[0,0.2,0.4,0.1].map((d) => <span key={d} className="eq-bar h-4 w-1 rounded-sm bg-neon-cyan" style={{ animationDelay: `${d}s` }} />)}</span>NOW PLAYING</p>
            <p className="mt-1 font-display text-2xl font-black">Jesper Jacobi on Spotify</p>
            <p className="text-sm opacity-70">Electronic music · Top tracks</p>
          </div>
          <Link to="/music" className="inline-flex items-center gap-2 rounded-full bg-neon-pink px-5 py-2.5 text-sm font-bold text-night-foreground transition hover:bg-neon-cyan hover:text-night">
            <Music className="h-4 w-4" /> Listen on the Music page
          </Link>
        </div>
      </section>

      <LiveBox />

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
          {items.map((f) => <Link key={f.title} to={CAT_TO[f.cat]} className="block"><FeedCard f={f} /></Link>)}
        </div>
      </section>
    </div>
  );
}
