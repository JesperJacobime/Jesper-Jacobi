import { pageStructuredData } from "@/lib/page-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { BrainChat } from "@/components/BrainChat";
import { autoPublishIfStale, listFeedPosts } from "@/lib/auto-engine";
import dj from "@/assets/music-dj.jpg";
import vinyl from "@/assets/music-vinyl.jpg";

export const Route = createFileRoute("/live")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Live Feed — Jesper Jacobi" },
      { name: "description", content: "Jesper Jacobi's live auto-feed with studio notes, tips and travel diaries — plus an instant chat." },
      { property: "og:title", content: "Live Feed — Jesper Jacobi" },
      { property: "og:description", content: "Studio notes, production tips and travel diaries, updated automatically." },
      { property: "og:url", content: "https://jesperjacobi.com/live" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/live" }],
    scripts: [pageStructuredData("/live", "Live", "CollectionPage"), {
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Blog", "@id": "https://jesperjacobi.com/live#feed",
        name: "Jesper Jacobi Live Feed", url: "https://jesperjacobi.com/live",
        description: "Jesper Jacobi's live analyses of music, tech and travel news.",
        author: { "@type": "Person", "@id": "https://jesperjacobi.com/jesper-jacobi#artist", name: "Jesper Jacobi", url: "https://jesperjacobi.com/jesper-jacobi" },
      }),
    }],
  }),
  component: LivePage,
});

function Banner({ img, kicker, title, to }: { img: string; kicker: string; title: string; to: "/music" | "/game" }) {
  return (
    <Link to={to} className="group relative block h-[520px] overflow-hidden rounded-xl border border-neon-cyan/25">
      <img src={img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" />
      <div className="absolute bottom-0 p-5">
        <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">{kicker}</p>
        <p className="mt-2 font-display text-2xl font-black text-night-foreground">{title}</p>
      </div>
    </Link>
  );
}

function LivePage() {
  const q = useQuery({ queryKey: ["feed_posts"], queryFn: listFeedPosts });
  const tried = useRef(false);
  useEffect(() => {
    if (!q.isSuccess || tried.current) return;
    tried.current = true;
    autoPublishIfStale(q.data[0]?.created_at).then((posted) => { if (posted) void q.refetch(); });
  }, [q.isSuccess, q.data, q]);

  return (
    <div className="min-h-screen bg-night text-night-foreground">
      <Header />
      <section className="mx-auto max-w-7xl px-6 py-12">
        <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">LIVE FEED</p>
        <h1 className="mt-2 font-display text-4xl font-black md:text-5xl">Fresh drops, every few hours</h1>
        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_2fr_1fr]">
          <aside className="space-y-6"><Banner img={dj} kicker="LIVE DJ SETS" title="Listen now" to="/music" /></aside>
          <main className="space-y-4">
            {q.isLoading && <p className="opacity-60">Loading…</p>}
            {q.error && <p className="text-neon-pink">Couldn't load the feed.</p>}
            {q.data?.length === 0 && <p className="opacity-60">First post is on its way…</p>}
            {q.data?.map((p) => (
              <article key={p.id} itemScope itemType="https://schema.org/BlogPosting" className="rounded-xl border border-neon-cyan/20 bg-card p-5 text-card-foreground">
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  {p.is_auto && <span className="rounded-full bg-neon-pink px-2 py-0.5 font-semibold tracking-widest text-night-foreground">AUTO</span>}
                  <time itemProp="datePublished" dateTime={p.created_at}>{new Date(p.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</time>
                  <span>· by <span itemProp="author" itemScope itemType="https://schema.org/Person"><span itemProp="name" className="font-semibold text-neon-amber">Jesper Jacobi</span></span></span>
                </div>
                <h2 itemProp="headline" className="mt-2 font-display text-xl font-black">{p.title}</h2>
                <p itemProp="articleBody" className="mt-2 whitespace-pre-line text-sm opacity-80">{p.content}</p>
                {p.source_url && <a href={p.source_url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-neon-cyan hover:underline">Source: {p.source_name ?? "read more"} ↗</a>}
              </article>
            ))}
          </main>
          <aside className="space-y-6"><BrainChat /><Banner img={vinyl} kicker="CYBER ARCADE" title="Play Beat Catcher" to="/game" /></aside>
        </div>
      </section>
    </div>
  );
}
