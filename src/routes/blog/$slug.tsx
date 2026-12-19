import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { getPublishedPost, formatDate } from "@/lib/posts";

export const Route = createFileRoute("/blog/$slug")({
  staticData: { sitemap: false },
  loader: async ({ params }) => ({ post: await getPublishedPost(params.slug).catch(() => null) }),
  head: ({ params, loaderData }) => {
    const p = loaderData?.post;
    const title = p ? `${p.title} — Jesper Jacobi` : "Blog post — Jesper Jacobi";
    const desc = p?.excerpt || (p ? `${p.title}: a ${p.category.toLowerCase()} post by Jesper Jacobi.` : "A post from Jesper Jacobi's blog.");
    const url = `https://jesperjacobi.com/blog/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(p?.cover_url?.startsWith("https://") ? [{ property: "og:image", content: p.cover_url }, { name: "twitter:image", content: p.cover_url }] : []),
        ...(p ? [] : [{ name: "robots", content: "noindex" }]),
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: PostPage,
});

function PostPage() {
  const { slug } = Route.useParams();
  const { data: p, isLoading } = useQuery({ queryKey: ["post", slug], queryFn: () => getPublishedPost(slug) });
  return (
    <div className="min-h-screen">
      <Header />
      <article className="mx-auto max-w-3xl px-6 py-20">
        <Link to="/blog" className="text-[11px] tracking-[0.3em] text-muted-foreground transition-colors hover:text-primary">← PLAYBOOK</Link>
        {isLoading && <p className="mt-12 text-muted-foreground">Loading…</p>}
        {!isLoading && !p && <p className="mt-12 text-muted-foreground">This article doesn't exist.</p>}
        {p && (
          <>
            <p className="mt-12 text-[11px] tracking-[0.3em] text-muted-foreground">{p.category.toUpperCase()} · {formatDate(p.published_at)}</p>
            <h1 className="mt-4 font-editorial text-4xl leading-tight md:text-6xl">{p.title}</h1>
            {p.excerpt && <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{p.excerpt}</p>}
            <p className="mt-6 text-[11px] tracking-[0.3em] text-muted-foreground">BY JESPER JACOBI</p>
            {p.cover_url && <img src={p.cover_url} alt="" className="mt-10 w-full rounded-2xl hairline" />}
            <div className="mt-12 space-y-6 border-t border-border pt-10 text-base leading-8 text-foreground/90 md:text-lg">
              {p.content.split(/\n{2,}/).map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)}
            </div>
            <div className="mt-16 border-t border-border pt-8">
              <Link to="/blog" className="text-sm text-foreground underline underline-offset-4 hover:text-primary">Back to the Playbook</Link>
            </div>
          </>
        )}
      </article>
    </div>
  );
}
