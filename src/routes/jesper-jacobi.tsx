import { pageStructuredData } from "@/lib/page-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { VitrineBox } from "@/components/VitrineBox";
import { Header } from "@/components/Header";
import { Principles } from "@/components/Principles";
import { Music, Code2, Briefcase } from "lucide-react";

export const Route = createFileRoute("/jesper-jacobi")({
  staticData: { sitemap: true },
  head: () => ({
    scripts: [pageStructuredData("/jesper-jacobi", "About Jesper Jacobi", "ProfilePage")],
    meta: [
      { title: "About — Jesper Jacobi" },
      { name: "description", content: "Who is Jesper Jacobi? An independent creative working across music, technology, AI and entrepreneurship." },
      { property: "og:title", content: "About — Jesper Jacobi" },
      { property: "og:description", content: "Who is Jesper Jacobi? An independent creative working across music, technology, AI and entrepreneurship." },
      { property: "og:url", content: "https://jesperjacobi.com/jesper-jacobi" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/jesper-jacobi" }],
  }),
  component: About,
});

const CHAPTERS = [
  { icon: Music, title: "Music & production", text: "Progressive house and melodic electronic music — songwriting and production made between Copenhagen and the road." },
  { icon: Code2, title: "Technology & AI", text: "Tools, scripts, automations and AI experiments that make creative work faster and stranger." },
  { icon: Briefcase, title: "Entrepreneurship", text: "Building digital platforms and ventures — from music services to travel concepts." },
];

function About() {
  return (
    <div className="min-h-screen">
      <Header />
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-[1fr_1fr]">
        <div className="reveal">
          <p className="text-[11px] tracking-[0.3em] text-muted-foreground">ABOUT</p>
          <h1 className="mt-4 font-editorial text-6xl md:text-8xl">Jesper Jacobi</h1>
          <p className="mt-6 max-w-lg text-lg text-muted-foreground">An independent creative working at the intersection of music, technology, artificial intelligence and entrepreneurship. This site is where those worlds meet — releases, hacks, ventures and writing.</p>
          <Link to="/contact" className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-xs font-semibold tracking-[0.2em] text-primary-foreground hover:bg-foreground">GET IN TOUCH</Link>
        </div>
        <div className="mx-auto w-full max-w-sm"><VitrineBox /></div>
      </section>
      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="grid gap-6 sm:grid-cols-3">
          {CHAPTERS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl hairline bg-card p-8">
              <Icon className="h-5 w-5 text-primary" />
              <h2 className="mt-6 font-display text-xl font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-6 pb-20"><Principles /></div>
      <section className="mx-auto max-w-4xl px-6 pb-24 text-center">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">PHILOSOPHY</p>
        <p className="mt-6 font-editorial text-4xl md:text-5xl">Beyond boundaries.</p>
      </section>
    </div>
  );
}
