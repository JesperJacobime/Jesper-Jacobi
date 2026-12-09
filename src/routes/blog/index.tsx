import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Music, Code2, Briefcase } from "lucide-react";
import { listPublishedPosts, formatDate } from "@/lib/posts";

// These are current areas of work, not dated biographical milestones.
const CHAPTERS = [
  { title: "Music & production", category: "MUSIC", icon: Music, text: "Electronic music, songwriting and production. A place for the sounds, sessions and releases that shape my work.", to: "/music" },
  { title: "Code & experiments", category: "HACK", icon: Code2, text: "Exploring AI, creative tools and automation — including the Live Pulse and digital showroom on this site.", to: "/hack" },
  { title: "Ideas into ventures", category: "VENTURES", icon: Briefcase, text: "Music services, digital platforms and travel concepts. Projects in progress, not a list of finished launches.", to: "/ventures" },
] as const;

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Journal — Jesper Jacobi" },
      { name: "description", content: "Explore Jesper Jacobi's journey across music, code and ventures, alongside his published essays and analysis." },
      { property: "og:title", content: "Journal — Jesper Jacobi" },
      { property: "og:description", content: "Explore Jesper Jacobi's journey across music, code and ventures, alongside his published essays and analysis." },
      { property: "og:url", content: "https://jesperjacobi.com/blog" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/blog" }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const { data, isLoading, error } = useQuery({ queryKey: ["posts", "published"], queryFn: listPublishedPosts });
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const cats = Array.from(new Set((data ?? []).map((p) => p.category)));
  const term = q.trim().toLowerCase();
  const list = (data ?? []).filter((p) => (!cat || p.category === cat) && (!term || `${p.title} ${p.excerpt}`.toLowerCase().includes(term)));
  const [featured, ...rest] = list;
  return (
    <div className="min-h-screen">
      <Header />
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">JOURNAL</p>
        <h1 className="reveal mt-4 max-w-3xl font-editorial text-5xl md:text-7xl">Jesper Jacobi</h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">Music. Code. Ideas in motion. One journey, beyond boundaries.</p>
        <div className="mt-10 flex items-center gap-4 border-t border-border pt-6">
          <h2 className="font-display text-sm font-medium">The journey so far</h2>
          <span className="text-xs text-muted-foreground">Ongoing chapters</span>
        </div>
        <ol aria-label="Jesper Jacobi journey" className="relative ml-2 mt-8 max-w-4xl border-l border-border">
          {CHAPTERS.map(({ title, category, icon: Icon, text, to }) => (
            <li key={category} className="relative pb-10 pl-8 last:pb-0 md:pl-12">
              <span aria-hidden="true" className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-primary ring-4 ring-background" />
              <Link to={to} className="group block border-b border-border pb-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div className="flex items-center gap-2 text-xs text-muted-foreground"><Icon aria-hidden="true" className="h-3.5 w-3.5" />{category}</div>
                <div className="mt-3 flex items-start justify-between gap-4">
                  <h3 className="font-editorial text-3xl leading-tight md:text-4xl">{title}</h3>
                  <ArrowUpRight aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                </div>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{text}</p>
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-16 border-t border-border pt-8">
          <h2 className="font-editorial text-3xl">Notes & perspectives</h2>
          <p className="mt-2 text-sm text-muted-foreground">Essays and analysis from Jesper Jacobi.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the Journal" aria-label="Search the Journal" className="w-full rounded-full hairline bg-card px-5 py-3 text-sm outline-hidden focus:border-primary" />
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <Button key={c} size="sm" variant={cat === c ? "default" : "outline"} aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)}>{c.toUpperCase()}</Button>
            ))}
          </div>
        </div>
        {isLoading && <p className="mt-12 text-muted-foreground">Loading…</p>}
        {error && <p className="mt-12 text-destructive">Couldn't load articles.</p>}
        {data?.length === 0 && <p className="mt-8 max-w-2xl text-sm text-muted-foreground">Latest thoughts are on the <Link to="/live" className="text-foreground underline underline-offset-4">Live feed</Link>.</p>}
        {data && data.length > 0 && list.length === 0 && <p className="mt-12 text-muted-foreground">No articles match.</p>}
        {featured && (
          <Link to="/blog/$slug" params={{ slug: featured.slug }} className="group mt-12 grid overflow-hidden rounded-2xl hairline bg-card md:grid-cols-2">
            {featured.cover_url && <div className="aspect-[4/3] overflow-hidden"><img src={featured.cover_url} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /></div>}
            <div className="flex flex-col justify-center p-8 md:p-12">
              <p className="text-[10px] tracking-[0.2em] text-muted-foreground">CURRENT FOCUS · {featured.category.toUpperCase()} · {formatDate(featured.published_at)}</p>
              <h2 className="mt-4 font-editorial text-4xl">{featured.title}</h2>
              <p className="mt-3 text-muted-foreground">{featured.excerpt}</p>
            </div>
          </Link>
        )}
        {rest.length > 0 && (
          <ol className="relative mt-16 border-l border-border pl-8 md:pl-12" aria-label="Journal timeline">
            {groupByMonth(rest).map(([label, posts]) => (
              <li key={label} className="mb-14 last:mb-0">
                <p className="-ml-8 mb-6 text-[11px] tracking-[0.35em] text-muted-foreground md:-ml-12"><span className="bg-background pr-3">{label}</span></p>
                <ul className="space-y-6">
                  {posts.map((p) => (
                    <li key={p.id} className="relative">
                      <span aria-hidden className="absolute -left-[37px] top-7 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background md:-left-[53px]" />
                      <Link to="/blog/$slug" params={{ slug: p.slug }} className="group grid gap-5 overflow-hidden rounded-2xl hairline bg-card p-5 transition hover:-translate-y-0.5 sm:grid-cols-[minmax(0,1fr)_180px]">
                        <div className="min-w-0">
                          <p className="text-[10px] tracking-[0.2em] text-muted-foreground">{formatDate(p.published_at)} · {p.category.toUpperCase()}</p>
                          <h2 className="mt-2 font-editorial text-2xl leading-snug">{p.title}</h2>
                          <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
                        </div>
                        {p.cover_url && <div className="aspect-[4/3] overflow-hidden rounded-xl"><img src={p.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" /></div>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function groupByMonth<T extends { published_at: string | null }>(posts: T[]): [string, T[]][] {
  const map = new Map<string, T[]>();
  for (const p of posts) {
    const d = p.published_at ? new Date(p.published_at) : null;
    const label = d ? `${d.getUTCFullYear()} · ${d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase()}` : "UNDATED";
    map.set(label, [...(map.get(label) ?? []), p]);
  }
  return [...map.entries()];
}
