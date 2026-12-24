import { pageStructuredData } from "@/lib/page-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Principles } from "@/components/Principles";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Music, Code2, Briefcase } from "lucide-react";
import { listPublishedPosts, formatDate } from "@/lib/posts";

// Biographical periods and descriptions supplied by Jesper in the uploaded Journal copy.
const JOURNEY = [
  {
    period: "2008 – 2012",
    title: "Entrepreneurial Debut & National Champion",
    text: "Founded first digital ventures in Denmark (JJCOM & Forum inc DK) and trained as a Web Integrator. Co-founded Polymono in Young Enterprise, winning the Danish National Championship for an interactive smartboard built with a modified Nintendo Wii controller — a win that also took the project to Iceland.",
  },
  {
    period: "2008 – 2023",
    title: "15 Years of Web, SEO & B2B Software",
    text: "Built and ran Forum inc DK for 15 years across web development, technical SEO, and digital portals. Worked as an SEO Specialist at Green.Click A/S (2011–2013) and led a B2B software platform as full-time Head of Growth from 2020 to 2023.",
  },
  {
    period: "2015 – 2024",
    title: "30+ Countries, Travel Hacking & Songwriting",
    text: "Traveled across Europe, the US, the Caribbean, and Latin America while diving deep into travel hacking and loyalty arbitrage. Returned to songwriting as a personal craft, releasing the single ‘Fabiana’ in 2024.",
  },
  {
    period: "Sep 2024 – Present",
    title: "Jacobi Music",
    text: "Leading Jacobi Music (jacobimusic.com) — a music news platform, tech hub, and independent label combining AI workflows, artist development, and global distribution.",
  },
  {
    period: "Nov 2024 – Present",
    title: "Based in Brazil, Stoner Rock & Digital Platforms",
    text: "Relocated base to Brazil, combining full-stack development and independent web projects (jesperjacobi.com, likethebeatles.com, mundodoaquario.com) with studio sessions in stoner rock — including ‘American Girl’, upcoming tracks, and an animated music film for ‘Fabiana’.",
  },
] as const;

const CHAPTERS = [
  { number: "01", title: "Music & production", category: "MUSIC", icon: Music, intro: "Songwriting, studio sessions and the sounds that shape my creative work.", text: "Rock, stoner rock, songwriting and studio sessions. A place for the sounds, recordings and releases that shape my creative work.", to: "/music" },
  { number: "02", title: "Code & experiments", category: "HACK", icon: Code2, intro: "AI, creative tools and automation — including Live Pulse and the digital showroom.", text: "Exploring AI, full-stack builds, creative tools and automation — including the Live Pulse and digital showroom on this site.", to: "/hack" },
  { number: "03", title: "Ideas into ventures", category: "VENTURES", icon: Briefcase, intro: "Music services, digital platforms and travel concepts currently in progress.", text: "Music services, digital platforms and travel hacking concepts. Projects in progress, not a list of finished launches.", to: "/ventures" },
] as const;

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  head: () => ({
    scripts: [pageStructuredData("/blog", "Playbook", "CollectionPage")],
    meta: [
      { title: "Playbook — Jesper Jacobi" },
      { name: "description", content: "Explore Jesper Jacobi's playbook across music, code and ventures, alongside his published essays and analysis." },
      { property: "og:title", content: "Playbook — Jesper Jacobi" },
      { property: "og:description", content: "Explore Jesper Jacobi's playbook across music, code and ventures, alongside his published essays and analysis." },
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
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
          <p className="text-[11px] tracking-[0.3em] text-muted-foreground">PLAYBOOK</p>
          <span aria-hidden="true" className="text-xs text-muted-foreground">·</span>
          <span className="text-xs text-muted-foreground">#RealOverImage</span>
        </div>
        <h1 className="reveal mt-4 max-w-3xl font-editorial text-5xl md:text-7xl">Jesper Jacobi</h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">Music. Code. Ideas in motion. One playbook, beyond boundaries.</p>

        <section aria-labelledby="overview-heading" className="mt-12 border-t border-border pt-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <h2 id="overview-heading" className="font-display text-sm font-medium">The playbook in brief</h2>
            <span className="text-xs text-muted-foreground">Ongoing chapters</span>
          </div>
          <ol aria-label="Jesper Jacobi playbook overview" className="relative ml-2 mt-8 max-w-4xl border-l border-border">
            {CHAPTERS.map(({ title, category, icon: Icon, intro, to }) => (
              <li key={category} className="relative pb-10 pl-8 last:pb-0 md:pl-12">
                <span aria-hidden="true" className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-primary ring-4 ring-background" />
                <Link to={to} className="group block border-b border-border pb-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground"><Icon aria-hidden="true" className="h-3.5 w-3.5" />{category}</div>
                  <div className="mt-3 flex items-start justify-between gap-4">
                    <h3 className="font-editorial text-3xl leading-tight md:text-4xl">{title}</h3>
                    <ArrowUpRight aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                  </div>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{intro}</p>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="journey-heading" className="mt-16 border-t border-border pt-10">
          <p className="text-[11px] tracking-[0.3em] text-muted-foreground">TIMELINE</p>
          <h2 id="journey-heading" className="mt-3 font-editorial text-4xl md:text-5xl">The playbook so far</h2>
          <ol aria-label="Jesper Jacobi biographical timeline" className="relative ml-2 mt-10 max-w-4xl border-l border-border">
            {JOURNEY.map(({ period, title, text }) => (
              <li key={period} className="relative pb-12 pl-8 last:pb-0 md:pl-12">
                <span aria-hidden="true" className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-primary ring-4 ring-background" />
                <p className="text-[11px] font-medium tracking-[0.2em] text-muted-foreground">{period.toUpperCase()}</p>
                <h3 className="mt-3 max-w-2xl font-editorial text-3xl leading-tight md:text-4xl">{title}</h3>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="chapters-heading" className="mt-20 border-t border-border pt-10">
          <p className="text-[11px] tracking-[0.3em] text-muted-foreground">FOCUS AREAS</p>
          <h2 id="chapters-heading" className="mt-3 font-editorial text-4xl">Ongoing chapters</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {CHAPTERS.map(({ number, title, category, icon: Icon, text, to }) => (
              <Link key={category} to={to} className="group flex flex-col rounded-2xl hairline bg-card p-6 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-2 tracking-[0.2em]"><Icon aria-hidden="true" className="h-3.5 w-3.5" />{category}</span>
                  <span className="font-mono">{number}</span>
                </div>
                <div className="mt-8 flex items-start justify-between gap-4">
                  <h3 className="font-editorial text-3xl leading-tight">{title}</h3>
                  <ArrowUpRight aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </Link>
            ))}
          </div>
        </section>

        <Principles className="mt-20 border-t border-border pt-10" />

        <section aria-labelledby="notes-heading" className="mt-20 border-t border-border pt-10">
          <p className="text-[11px] tracking-[0.3em] text-muted-foreground">NOTES & PERSPECTIVES</p>
          <h2 id="notes-heading" className="mt-3 font-editorial text-4xl">Essays and analysis</h2>
          <p className="mt-3 text-sm text-muted-foreground">Perspectives on music, AI, technology and business from Jesper Jacobi.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the Playbook" aria-label="Search the Playbook" className="w-full rounded-full hairline bg-card px-5 py-3 text-sm outline-hidden focus:border-primary" />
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
                <h3 className="mt-4 font-editorial text-4xl">{featured.title}</h3>
                <p className="mt-3 text-muted-foreground">{featured.excerpt}</p>
              </div>
            </Link>
          )}
          {rest.length > 0 && (
            <ol className="relative mt-16 border-l border-border pl-8 md:pl-12" aria-label="Playbook article timeline">
              {groupByMonth(rest).map(([label, posts]) => (
                <li key={label} className="mb-14 last:mb-0">
                  <p className="-ml-8 mb-6 text-[11px] tracking-[0.35em] text-muted-foreground md:-ml-12"><span className="bg-background pr-3">{label}</span></p>
                  <ul className="space-y-6">
                    {posts.map((p) => (
                      <li key={p.id} className="relative">
                        <span aria-hidden="true" className="absolute -left-[37px] top-7 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background md:-left-[53px]" />
                        <Link to="/blog/$slug" params={{ slug: p.slug }} className="group grid gap-5 overflow-hidden rounded-2xl hairline bg-card p-5 transition hover:-translate-y-0.5 sm:grid-cols-[minmax(0,1fr)_180px]">
                          <div className="min-w-0">
                            <p className="text-[10px] tracking-[0.2em] text-muted-foreground">{formatDate(p.published_at)} · {p.category.toUpperCase()}</p>
                            <h3 className="mt-2 font-editorial text-2xl leading-snug">{p.title}</h3>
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
