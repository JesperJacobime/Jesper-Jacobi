import { pageStructuredData } from "@/lib/page-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/Header";
import { VENTURES } from "@/lib/ventures";

export const Route = createFileRoute("/ventures")({
  staticData: { sitemap: true },
  head: () => ({
    scripts: [pageStructuredData("/ventures", "Ventures", "CollectionPage")],
    meta: [
      { title: "Ventures — Jesper Jacobi" },
      { name: "description", content: "Entrepreneurial and digital projects by Jesper Jacobi: Jacobi Music, Ticketpass.me and travel concepts." },
      { property: "og:title", content: "Ventures — Jesper Jacobi" },
      { property: "og:description", content: "Entrepreneurial and digital projects by Jesper Jacobi." },
      { property: "og:url", content: "https://jesperjacobi.com/ventures" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/ventures" }],
  }),
  component: Ventures,
});

function Ventures() {
  return (
    <div className="min-h-screen">
      <Header />
      <section className="mx-auto max-w-6xl px-6 pb-10 pt-20">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">VENTURES</p>
        <h1 className="reveal mt-4 max-w-3xl font-editorial text-5xl md:text-7xl">Platforms, projects and experiments.</h1>
        <p className="mt-6 max-w-xl text-muted-foreground">A working overview — each project is labelled with where it really stands.</p>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-24 md:grid-cols-3">
        {VENTURES.map((v) => {
          const body = (
            <>
              <div className="aspect-[4/5] overflow-hidden"><img src={v.image} alt="" loading="lazy" className="h-full w-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" /></div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-3 text-[10px] tracking-[0.2em] text-muted-foreground">
                  <span>{v.category.toUpperCase()}</span>
                  <span className="rounded-full hairline px-2.5 py-1">{v.status.toUpperCase()}</span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-semibold">{v.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{v.text}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-xs tracking-[0.18em]">{v.internal ? "EXPLORE" : "VISIT"} <ArrowUpRight className="h-3.5 w-3.5" /></span>
              </div>
            </>
          );
          const cls = "group block overflow-hidden rounded-2xl hairline bg-card shadow-sm transition hover:-translate-y-1";
          return v.internal
            ? <Link key={v.slug} to={v.internal} className={cls}>{body}</Link>
            : <a key={v.slug} href={v.href} target="_blank" rel="noreferrer" className={cls}>{body}</a>;
        })}
      </section>
    </div>
  );
}
