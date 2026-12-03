import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Header } from "@/components/Header";
import { listPublishedPosts, formatDate } from "@/lib/posts";

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Journal — Jesper Jacobi" },
      { name: "description", content: "Editorial articles on music, AI, technology, business and travel by Jesper Jacobi." },
      { property: "og:title", content: "Journal — Jesper Jacobi" },
      { property: "og:description", content: "Editorial articles on music, AI, technology, business and travel by Jesper Jacobi." },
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
        <h1 className="reveal mt-4 max-w-3xl font-editorial text-5xl md:text-7xl">Perspectives on music, AI, technology & business.</h1>
        <div className="mt-10 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the Journal" aria-label="Search the Journal" className="w-full rounded-full hairline bg-card px-5 py-3 text-sm outline-hidden focus:border-primary" />
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(cat === c ? null : c)} className={`rounded-full px-3 py-1.5 text-[11px] tracking-widest ${cat === c ? "bg-primary text-primary-foreground" : "hairline text-muted-foreground"}`}>{c.toUpperCase()}</button>
            ))}
          </div>
        </div>
        {isLoading && <p className="mt-12 text-muted-foreground">Loading…</p>}
        {error && <p className="mt-12 text-destructive">Couldn't load articles.</p>}
        {data?.length === 0 && <p className="mt-12 max-w-2xl text-muted-foreground">No articles yet. The Journal will hold Jesper Jacobi's essays, guides and analysis. Meanwhile, catch the latest takes on the <Link to="/live" className="text-foreground underline underline-offset-4">Live feed</Link>.</p>}
        {data && data.length > 0 && list.length === 0 && <p className="mt-12 text-muted-foreground">No articles match.</p>}
        {featured && (
          <Link to="/blog/$slug" params={{ slug: featured.slug }} className="group mt-12 grid overflow-hidden rounded-2xl hairline bg-card md:grid-cols-2">
            {featured.cover_url && <div className="aspect-[4/3] overflow-hidden"><img src={featured.cover_url} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /></div>}
            <div className="flex flex-col justify-center p-8 md:p-12">
              <p className="text-[10px] tracking-[0.2em] text-muted-foreground">FEATURED · {featured.category.toUpperCase()} · {formatDate(featured.published_at)}</p>
              <h2 className="mt-4 font-editorial text-4xl">{featured.title}</h2>
              <p className="mt-3 text-muted-foreground">{featured.excerpt}</p>
            </div>
          </Link>
        )}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <Link key={p.id} to="/blog/$slug" params={{ slug: p.slug }} className="group overflow-hidden rounded-2xl hairline bg-card transition hover:-translate-y-1">
              {p.cover_url && <div className="aspect-[4/3] overflow-hidden"><img src={p.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" /></div>}
              <div className="p-6">
                <p className="text-[10px] tracking-[0.2em] text-muted-foreground">{p.category.toUpperCase()} · {formatDate(p.published_at)}</p>
                <h2 className="mt-2 font-editorial text-2xl leading-snug">{p.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
