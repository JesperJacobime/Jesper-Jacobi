import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { Header } from "@/components/Header";
import { PulsePostCard } from "@/components/PulsePostCard";
import { loadPulsePost } from "@/lib/pulse.functions";
import { PULSE_RSS_PATH, pulseURL } from "@/lib/pulse";

const pulseQuery = (slug: string) => queryOptions({
  queryKey: ["pulse", slug],
  queryFn: async () => {
    const post = await loadPulsePost({ data: { slug } });
    if (!post) throw notFound();
    return post;
  },
  refetchInterval: 60_000,
});
export const Route = createFileRoute("/pulse/$slug")({
  staticData: { sitemap: true },
  loader: ({ params, context }) => context.queryClient.ensureQueryData(pulseQuery(params.slug)),
  head: ({ loaderData: p }) => {
    const title = p ? `${p.content.slice(0, 80)} — Jesper Jacobi` : "Unavailable take — Jesper Jacobi";
    const description = p?.content ?? "This Jesper Jacobi Live Pulse take is unavailable.";
    return {
      meta: [
        { title }, { name: "description", content: description },
        { property: "og:title", content: title }, { property: "og:description", content: description },
        { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
        ...(p ? [{ property: "og:url", content: pulseURL(p.slug) }, { property: "article:published_time", content: p.created_at }] : [{ name: "robots", content: "noindex" }]),
      ],
      links: [
        ...(p ? [{ rel: "canonical", href: pulseURL(p.slug) }] : []),
        { rel: "alternate", type: "application/rss+xml", title: "Jesper Jacobi Live Pulse", href: PULSE_RSS_PATH },
      ],
      scripts: p ? [{ type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Article", headline: p.content.slice(0, 100), articleBody: p.content,
        datePublished: p.created_at, url: pulseURL(p.slug), mainEntityOfPage: pulseURL(p.slug),
        author: { "@type": "Person", name: "Jesper Jacobi", url: "https://jesperjacobi.com/jesper-jacobi" },
      }).replace(/</g, "\\u003c") }] : [],
    };
  },
  component: PulsePage,
});
function PulsePage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(pulseQuery(slug));
  const qc = useQueryClient();
  const updated = useCallback(() => { void qc.invalidateQueries({ queryKey: ["pulse", slug] }); }, [qc, slug]);
  return <div className="min-h-screen bg-background text-foreground"><Header /><main className="mx-auto max-w-3xl px-6 pb-20 pt-36">
    <Link to="/" className="text-xs text-muted-foreground">← HOME</Link>
    <h1 className="my-8 font-editorial text-4xl">Jesper Jacobi · Live Pulse</h1>
    <PulsePostCard post={data} onUpdated={updated} detail />
    <a href={PULSE_RSS_PATH} className="mt-6 inline-block text-xs text-muted-foreground">RSS FEED ↗</a>
  </main></div>;
}