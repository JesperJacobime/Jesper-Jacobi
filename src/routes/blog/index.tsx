import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { listPublishedPosts, formatDate } from "@/lib/posts";

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Blog — Jesper Jacobi" },
      { name: "description", content: "Stories, studio notes, hacks and travel logs from Jesper Jacobi." },
      { property: "og:title", content: "Blog — Jesper Jacobi" },
      { property: "og:description", content: "Stories, studio notes, hacks and travel logs from Jesper Jacobi." },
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
  return (
    <div className="min-h-screen bg-night text-night-foreground">
      <Header />
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">THE BLOG</p>
        <h1 className="mt-3 font-display text-4xl font-black md:text-6xl">Notes from the studio & the road</h1>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading && <p className="opacity-60">Loading…</p>}
          {error && <p className="text-neon-pink">Couldn't load posts.</p>}
          {data?.length === 0 && <p className="opacity-80 sm:col-span-2 lg:col-span-3">No posts yet. This journal will hold Jesper Jacobi's studio notes, production and code hacks, and travel logs from festivals and nomad studios. Meanwhile, catch the latest takes on the <Link to="/live" className="text-neon-cyan underline">Live feed</Link>.</p>}
          {data?.map((p) => (
            <Link key={p.id} to="/blog/$slug" params={{ slug: p.slug }} className="group overflow-hidden rounded-xl border border-neon-cyan/20 bg-card text-card-foreground transition hover:-translate-y-1 hover:border-neon-cyan">
              {p.cover_url && <div className="aspect-[4/3] overflow-hidden"><img src={p.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" /></div>}
              <div className="p-5">
                <span className="rounded-full bg-neon-pink px-2.5 py-0.5 text-[10px] font-semibold tracking-widest text-night-foreground">{p.category.toUpperCase()}</span>
                <p className="mt-3 text-[11px] text-muted-foreground">{formatDate(p.published_at)}</p>
                <h2 className="mt-1 text-lg font-bold leading-snug">{p.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{p.excerpt}</p>
                <span className="mt-3 inline-block text-xs font-semibold text-neon-cyan">Read →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
