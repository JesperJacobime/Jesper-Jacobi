import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { getPublishedPost, formatDate } from "@/lib/posts";

export const Route = createFileRoute("/blog/$slug")({
  staticData: { sitemap: false },
  head: ({ params }) => ({
    meta: [
      { title: "Blog post — Jesper Jacobi" },
      { name: "description", content: "A post from Jesper Jacobi's blog." },
      { property: "og:title", content: "Blog post — Jesper Jacobi" },
      { property: "og:description", content: "A post from Jesper Jacobi's blog." },
      { property: "og:url", content: `https://jesperjacobi.com/blog/${params.slug}` },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `https://jesperjacobi.com/blog/${params.slug}` }],
  }),
  component: PostPage,
});

function PostPage() {
  const { slug } = Route.useParams();
  const { data: p, isLoading } = useQuery({ queryKey: ["post", slug], queryFn: () => getPublishedPost(slug) });
  return (
    <div className="min-h-screen bg-night text-night-foreground">
      <Header />
      <article className="mx-auto max-w-3xl px-6 py-16">
        <Link to="/blog" className="text-xs font-semibold tracking-widest text-neon-cyan">← ALL POSTS</Link>
        {isLoading && <p className="mt-8 opacity-60">Loading…</p>}
        {!isLoading && !p && <p className="mt-8">This post doesn't exist.</p>}
        {p && (
          <>
            <p className="mt-8 text-xs tracking-widest text-neon-amber">{p.category.toUpperCase()} · {formatDate(p.published_at)}</p>
            <h1 className="mt-3 font-display text-4xl font-black md:text-5xl">{p.title}</h1>
            {p.excerpt && <p className="mt-4 text-lg opacity-80">{p.excerpt}</p>}
            {p.cover_url && <img src={p.cover_url} alt="" className="mt-8 w-full rounded-xl border border-neon-cyan/20" />}
            <div className="mt-8 space-y-4 leading-relaxed opacity-90">
              {p.content.split(/\n{2,}/).map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)}
            </div>
          </>
        )}
      </article>
    </div>
  );
}
