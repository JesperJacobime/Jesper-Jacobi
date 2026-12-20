import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Music, Code2, BookOpen, Plane, Tag } from "lucide-react";
import { Header } from "@/components/Header";
import { FeedCard } from "@/components/FeedCard";
import { FEED, type Cat } from "@/lib/feed";
import { LiveBox } from "@/components/LiveBox";
import { LivePulseBox } from "@/components/LivePulseBox";
import { GlassBoxSlot } from "@/components/GlassBoxSlot";
import { useQuery } from "@tanstack/react-query";
import { listPublishedPosts, formatDate } from "@/lib/posts";
import { VENTURES } from "@/lib/ventures";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";
import heroImage from "@/assets/jesper-jacobi-hero.png.asset.json";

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
        <img src={heroImage.url} alt="Jesper Jacobi with digital displays overlooking a city at night" width={1768} height={889} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover object-[60%_center] md:object-center" />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/50 to-transparent" />
        <div className="relative mx-auto w-full max-w-6xl px-6 pb-20 pt-24">
          <div className="reveal">
            <p className="text-[11px] tracking-[0.35em] text-muted-foreground">JESPER JACOBI</p>
            <h1 className="mt-6 font-display text-6xl font-semibold leading-[0.95] tracking-tight md:text-8xl">
              Beyond<br /><span className="font-editorial italic font-medium text-primary">boundaries.</span>
            </h1>
            <p className="mt-6 text-sm tracking-[0.25em] text-muted-foreground">MUSIC · TECHNOLOGY · INNOVATION · BUSINESS</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/music" className="rounded-full bg-primary px-6 py-3 text-xs font-semibold tracking-[0.2em] text-primary-foreground transition hover:bg-foreground">LISTEN</Link>
              <Link to="/ventures" className="rounded-full hairline px-6 py-3 text-xs tracking-[0.2em] transition hover:bg-card">EXPLORE WORK</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="gallery-room px-6 py-16">
        <div className="mx-auto w-full max-w-sm"><GlassBoxSlot /></div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">INTRODUCTION</p>
        <p className="mt-6 font-editorial text-3xl leading-snug md:text-5xl">An independent creative working where music, technology, artificial intelligence and entrepreneurship meet.</p>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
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
            <Link key={v.slug} to="/ventures" className="group overflow-hidden rounded-2xl hairline bg-card">
              <div className="aspect-[4/3] overflow-hidden"><img src={v.image} alt="" loading="lazy" className="h-full w-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" /></div>
              <div className="p-5"><p className="text-[10px] tracking-[0.2em] text-muted-foreground">{v.status.toUpperCase()}</p><h3 className="mt-2 text-xl font-semibold">{v.name}</h3></div>
            </Link>
          ))}
        </div>
      </section>

      <LivePulseBox />
      <LiveBox />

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
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">THE FEED</p>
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
