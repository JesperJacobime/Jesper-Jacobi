import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Music, Code2, BookOpen, Plane, Tag } from "lucide-react";
import { Header } from "@/components/Header";
import { FeedCard } from "@/components/FeedCard";
import { FEED, type Cat } from "@/lib/feed";
import { LiveBox } from "@/components/LiveBox";
import { LivePulseBox } from "@/components/LivePulseBox";
import { GalleryShowcase } from "@/components/GalleryShowcase";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";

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

type To = "/music" | "/travel" | "/hack" | "/game" | "/jesper-jacobi";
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

  return (
    <div className="min-h-screen">
      <Header />
      <h1 className="mx-auto max-w-6xl px-6 pt-6 text-center font-display text-xl font-black tracking-wide md:text-2xl">Jesper Jacobi — electronic music, studio & code hacks, travel</h1>
      <GalleryShowcase />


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

      <LivePulseBox />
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
              <button key={c} onClick={() => changeFilter(filter === c ? null : c)}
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
