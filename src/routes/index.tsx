import { pageStructuredData } from "@/lib/page-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Music, Code2, BookOpen, Plane, Tag, ArrowUpRight, Play } from "lucide-react";
import { Header } from "@/components/Header";
import { FeedCard } from "@/components/FeedCard";
import { FEED, type Cat } from "@/lib/feed";
import { LivePulseBox } from "@/components/LivePulseBox";
import { useQuery } from "@tanstack/react-query";
import { listPublishedPosts, formatDate } from "@/lib/posts";
import { VENTURES } from "@/lib/ventures";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";
import heroImage from "@/assets/jesper-jacobi-hero.webp.asset.json";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    scripts: [pageStructuredData("/", "Jesper Jacobi", "WebPage")],
    meta: [
      { title: "Jesper Jacobi — Electronic & Cyberpunk Music" },
      { name: "description", content: "Explore music by Jesper Jacobi, from electronic sounds to cyberpunk music, plus studio hacks, travel stories and arcade games." },
      { property: "og:title", content: "Jesper Jacobi — Electronic & Cyberpunk Music" },
      { property: "og:description", content: "Explore music by Jesper Jacobi, from electronic sounds to cyberpunk music, plus studio hacks, travel stories and arcade games." },
      { property: "og:url", content: "https://jesperjacobi.com/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/" }, { rel: "alternate", type: "application/rss+xml", title: "Jesper Jacobi Live Pulse", href: "/api/public/pulse.rss" }],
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

type To = "/music" | "/travel" | "/hack" | "/game" | "/jesper-jacobi" | "/ventures";
const WORLDS: { n: string; title: string; text: string; to: To }[] = [
  { n: "01", title: "Music", text: "Creative expression, songwriting and production.", to: "/music" },
  { n: "02", title: "Hack", text: "Technology, AI, coding, digital tools and experiments.", to: "/hack" },
  { n: "03", title: "Ventures", text: "Entrepreneurship, platforms and digital projects.", to: "/ventures" },
];
const CAT_TO: Record<Cat, To> = { Music: "/music", Code: "/hack", Guide: "/travel", Travel: "/travel", Deal: "/travel" };

function Index() {
  const [showPlayer, setShowPlayer] = useState(false);
  const [filter, setFilter] = useState<Cat | null>(null);
  const items = filter ? FEED.filter((f) => f.cat === filter) : FEED;

  function changeFilter(next: Cat | null) {
    if (next !== null && !CATS.some(({ c }) => c === next)) throw new Error("Unknown category; expected Music, Code, Guide, Travel, Deal, or All.");
    setFilter(next);
  }

  useWebMCP({
    name: "list_feed_items",
    description: "List the feed items currently shown on Jesper Jacobi's homepage, respecting the active category filter.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () => runWebMCPTool("list_feed_items", () =>
      items.length === 0
        ? "No feed items shown."
        : items.map((item) => `${item.cat}: ${item.title} (${item.date})`).join("\n")),
  });

  useWebMCP({
    name: "filter_feed_items",
    description: "Change the homepage feed category to Music, Code, Guide, Travel, Deal, or All.",
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", enum: ["All", "Music", "Code", "Guide", "Travel", "Deal"], description: "The feed category to show." },
      },
      required: ["category"],
      additionalProperties: false,
    },
    execute: ({ category }: { category: string }) => runWebMCPTool("filter_feed_items", () => {
      if (category !== "All" && !CATS.some(({ c }) => c === category)) throw new Error("Unknown category; expected Music, Code, Guide, Travel, Deal, or All.");
      changeFilter(category === "All" ? null : category as Cat);
      return category === "All" ? "Showing all feed items." : `Showing ${category} feed items.`;
    }),
  });

  const { data: posts } = useQuery({ queryKey: ["posts", "published"], queryFn: listPublishedPosts });
  const latest = (posts ?? []).slice(0, 3);

  return (
    <div className="min-h-screen">
      <Header />

      <section className="relative flex min-h-[80vh] items-end overflow-hidden">
        <h1 className="sr-only">Jesper Jacobi</h1>
        <img src={heroImage.url} alt="Jesper Jacobi with digital displays overlooking a city at night" width={1768} height={889} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[60%_center] md:object-center" />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/50 to-transparent" />
      </section>

      <div aria-label="Jesper Jacobi creative focus" className="border-y border-border">
        <div className="mx-auto grid max-w-6xl gap-4 px-6 py-5 text-[10px] tracking-[0.18em] text-muted-foreground sm:grid-cols-3">
          <p><span className="text-foreground">JESPER JACOBI</span> / INDEPENDENT CREATIVE</p>
          <p>FOCUS / MUSIC · TECHNOLOGY · BUSINESS</p>
          <Link to="/lab" className="flex items-center gap-2 text-foreground">EXPLORE THE LAB <ArrowUpRight className="size-3" /></Link>
        </div>
      </div>

      <section className="mx-auto max-w-4xl px-6 py-16 text-center md:py-20">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">MY WORLD</p>
        <p className="mt-6 font-editorial text-3xl leading-snug md:text-5xl">An independent creative working where music, technology, artificial intelligence and entrepreneurship meet.</p>
      </section>

      <section aria-labelledby="home-music-title" className="mx-auto max-w-6xl px-6 pb-16 md:pb-20">
        <div className="grid gap-8 rounded-2xl border border-border bg-card p-6 md:grid-cols-[1fr_1.2fr] md:items-center md:p-10">
          <div>
            <p className="text-[11px] tracking-[0.3em] text-muted-foreground">01 / SOUND</p>
            <h2 id="home-music-title" className="mt-4 font-editorial text-4xl md:text-5xl">Hear my world.</h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">Electronic sounds, cyberpunk influences and the creative side of Jesper Jacobi.</p>
            <Link to="/music" className="mt-6 inline-flex items-center gap-2 text-xs tracking-[0.2em]">EXPLORE MUSIC <ArrowUpRight className="size-4" /></Link>
          </div>
          <div className="min-w-0">
            {showPlayer ? (
              <iframe title="Jesper Jacobi on Spotify" src="https://open.spotify.com/embed/artist/7zQzfxzeQHOZiKVk7Bzo33?utm_source=generator&theme=0" width="100%" height="352" className="rounded-xl border-0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
            ) : (
              <div className="flex min-h-44 flex-col items-start justify-center rounded-xl border border-border bg-background p-6">
                <Music className="size-7 text-muted-foreground" />
                <button onClick={() => setShowPlayer(true)} className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-semibold tracking-widest text-primary-foreground"><Play className="size-4" /> LOAD SPOTIFY PLAYER</button>
                <p className="mt-3 text-xs text-muted-foreground">Spotify connects only when you load the player. No autoplay.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16 md:pb-20">
        <div className="grid gap-px overflow-hidden rounded-2xl hairline bg-border md:grid-cols-3">
          {WORLDS.map((w) => (
            <Link key={w.n} to={w.to} className="group bg-background p-8 transition hover:bg-card md:p-10">
              <span className="font-editorial text-5xl text-muted-foreground">{w.n}</span>
              <h2 className="mt-8 font-display text-3xl font-semibold tracking-tight">{w.title}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{w.text}</p>
              <span className="mt-8 inline-block text-xs tracking-[0.2em] transition group-hover:translate-x-1">ENTER →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="flex items-end justify-between gap-6"><div><p className="text-[11px] tracking-[0.3em] text-muted-foreground">SELECTED WORK</p><h2 className="mt-3 font-editorial text-4xl md:text-5xl">Ventures & projects</h2></div><Link to="/ventures" className="shrink-0 text-xs tracking-[0.2em] text-muted-foreground hover:text-foreground">ALL →</Link></div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {VENTURES.map((v) => (
            <Link key={v.slug} to="/ventures" className="group overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50">
              <div className="relative aspect-[4/3] overflow-hidden"><img src={v.image} alt="" loading="lazy" className="h-full w-full object-cover grayscale motion-safe:transition motion-safe:duration-700 motion-safe:group-hover:scale-105 group-hover:grayscale-0" /><span className="absolute bottom-4 left-4 rounded-full border border-border bg-background px-3 py-1.5 text-[10px] tracking-widest">{v.category.toUpperCase()}</span></div>
              <div className="p-6"><p className="text-[10px] tracking-[0.2em] text-muted-foreground">{v.status.toUpperCase()}</p><h3 className="mt-3 flex items-center justify-between gap-3 text-xl font-semibold">{v.name}<ArrowUpRight className="size-4 shrink-0 text-muted-foreground" /></h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{v.text}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <LivePulseBox />
      <div className="mx-auto max-w-6xl px-6">
        <Link to="/live" className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-6 text-sm text-muted-foreground hover:text-foreground"><span>Go deeper — explore Jesper’s Brain and the Live page.</span><span className="inline-flex items-center gap-2 text-xs tracking-widest">OPEN LIVE <ArrowUpRight className="size-4" /></span></Link>
      </div>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="flex items-end justify-between gap-6"><div><p className="text-[11px] tracking-[0.3em] text-muted-foreground">PLAYBOOK</p><h2 className="mt-3 font-editorial text-4xl md:text-5xl">Latest writing</h2></div><Link to="/blog" className="shrink-0 text-xs tracking-[0.2em] text-muted-foreground hover:text-foreground">ALL →</Link></div>
        {latest.length === 0 ? (
          <p className="mt-8 max-w-xl text-muted-foreground">The first Playbook articles are on their way.</p>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {latest.map((p) => (
              <Link key={p.id} to="/blog/$slug" params={{ slug: p.slug }} className="group rounded-2xl hairline bg-card p-6 transition hover:-translate-y-1">
                <p className="text-[10px] tracking-[0.2em] text-muted-foreground">{p.category.toUpperCase()} · {formatDate(p.published_at)}</p>
                <h3 className="mt-3 font-editorial text-2xl">{p.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{p.excerpt}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">THE COLLECTION / BROWSE BY TOPIC</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-editorial text-4xl md:text-5xl">Notes, guides & finds</h2>
          <div className="flex flex-wrap gap-2">
            {CATS.map(({ c, icon: Icon }) => (
              <button key={c} onClick={() => changeFilter(filter === c ? null : c)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] tracking-widest transition ${filter === c ? "bg-primary text-primary-foreground" : "hairline text-muted-foreground hover:text-foreground"}`}>
                <Icon className="h-3 w-3" /> {c.toUpperCase()} · {FEED.filter((f) => f.cat === c).length}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((f) => <Link key={f.title} to={CAT_TO[f.cat]} className="block"><FeedCard f={f} /></Link>)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid items-center gap-10 rounded-2xl hairline bg-card p-8 md:grid-cols-[1fr_auto] md:p-12">
          <div><p className="text-[11px] tracking-[0.3em] text-muted-foreground">ABOUT</p><p className="mt-4 max-w-2xl font-editorial text-3xl md:text-4xl">Producer, coder and builder — curious about what happens when creativity meets technology.</p></div>
          <Link to="/jesper-jacobi" className="w-fit rounded-full hairline px-6 py-3 text-xs tracking-[0.2em] hover:bg-background">FULL BIOGRAPHY →</Link>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-4xl px-6 py-24 text-center">
          <h2 className="font-editorial text-5xl md:text-6xl">Let's work together.</h2>
          <p className="mt-4 text-muted-foreground">Collaborations, business, music and media inquiries.</p>
          <Link to="/contact" className="mt-8 inline-block rounded-full bg-primary px-8 py-3 text-xs font-semibold tracking-[0.2em] text-primary-foreground hover:bg-foreground">GET IN TOUCH</Link>
        </div>
      </section>
    </div>
  );
}
