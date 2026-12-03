import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { FeedCard } from "@/components/FeedCard";
import { HackConsole } from "@/components/HackConsole";
import { FEED } from "@/lib/feed";

export const Route = createFileRoute("/hack")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Hack — Jesper Jacobi" },
      { name: "description", content: "Code tips, DAW shortcuts and studio hacks from Jesper Jacobi." },
      { property: "og:title", content: "Hack — Jesper Jacobi" },
      { property: "og:description", content: "Code tips, DAW shortcuts and studio hacks from Jesper Jacobi." },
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
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((f) => <FeedCard key={f.title} f={f} />)}
          </div>
        </section>
      </div>
    );
  },
});
