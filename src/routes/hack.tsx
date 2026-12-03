import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { FeedCard } from "@/components/FeedCard";
import { HackConsole } from "@/components/HackConsole";
import { FEED } from "@/lib/feed";

export const Route = createFileRoute("/hack")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Code, Security & Studio Hacks — Jesper Jacobi" },
      { name: "description", content: "Live terminal, code snippets, security basics, DAW shortcuts and studio workflow hacks from producer and coder Jesper Jacobi." },
      { property: "og:title", content: "Code, Security & Studio Hacks — Jesper Jacobi" },
      { property: "og:description", content: "Live terminal, code snippets, security basics, DAW shortcuts and studio workflow hacks from producer and coder Jesper Jacobi." },
      { property: "og:url", content: "https://jesperjacobi.com/hack" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/hack" }],
  }),
  component: () => {
    const items = FEED.filter((f) => f.cat === "Code" || f.cat === "Guide");
    return (
      <div className="min-h-screen bg-night text-night-foreground">
        <Header />
        <HackConsole />
        <section className="mx-auto max-w-6xl px-6 py-16">
          <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">HACK</p>
          <h1 className="mt-3 font-display text-4xl font-black md:text-5xl">Code, security & studio hacks</h1>
          <p className="mt-4 max-w-2xl text-sm opacity-80 md:text-base">Practical tips from Jesper Jacobi's own setup: small scripts that automate studio chores, DAW shortcuts that speed up a session, and security basics for keeping your music, accounts and gear safe. Try the terminal above, then dig into the guides below.</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((f) => <FeedCard key={f.title} f={f} />)}
          </div>
        </section>
      </div>
    );
  },
});
