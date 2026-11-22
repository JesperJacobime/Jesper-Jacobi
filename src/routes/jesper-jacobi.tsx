import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Music, Code2, Plane } from "lucide-react";

export const Route = createFileRoute("/jesper-jacobi")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "About — Jesper Jacobi" },
      { name: "description", content: "Who is Jesper Jacobi? Producer, coder and traveler." },
      { property: "og:title", content: "About — Jesper Jacobi" },
      { property: "og:description", content: "Who is Jesper Jacobi? Producer, coder and traveler." },
      { property: "og:url", content: "https://jesperjacobi.com/jesper-jacobi" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/jesper-jacobi" }],
  }),
  component: About,
});

const FACTS = [
  { icon: Music, title: "Producer", text: "Progressive house and melodic electronic music, made between Copenhagen and the road." },
  { icon: Code2, title: "Coder", text: "Tools, scripts and hacks that make studio life faster." },
  { icon: Plane, title: "Traveler", text: "From Berlin to Tokyo — the cities and festivals that feed the music." },
];

function About() {
  return (
    <div className="min-h-screen">
      <Header />
      <section className="bg-night py-24 text-night-foreground">
        <div className="mx-auto max-w-6xl px-6">
          <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">ABOUT</p>
          <h1 className="mt-3 font-display text-4xl font-black md:text-6xl">Jesper Jacobi</h1>
          <p className="mt-4 max-w-xl text-sm opacity-80 md:text-base">
            Producer, coder and traveler. This site is where music, media and tech meet — releases, guides, hacks and stories from the road.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 sm:grid-cols-3">
          {FACTS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-night text-neon-cyan">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-lg font-extrabold">{title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
