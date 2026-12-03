import { createFileRoute } from "@tanstack/react-router";
import { NeonCatch } from "@/components/NeonCatch";

export const Route = createFileRoute("/game")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Beat Catcher Arcade Game — Jesper Jacobi" },
      { name: "description", content: "Play Beat Catcher, a neon arcade mini-game by Jesper Jacobi." },
      { property: "og:title", content: "Beat Catcher Arcade Game — Jesper Jacobi" },
      { property: "og:description", content: "Play Beat Catcher, a neon arcade mini-game by Jesper Jacobi." },
      { property: "og:url", content: "https://jesperjacobi.com/game" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/game" }],
  }),
  component: GamePage,
});

function GamePage() {
  return (
    <main className="min-h-screen bg-night px-6 py-16 text-night-foreground">
      <div className="mx-auto max-w-3xl text-center">
        <div className="text-xs font-bold tracking-[0.3em] text-neon-pink">GAME</div>
        <h1 className="mt-3 font-display text-4xl font-black tracking-tight md:text-5xl">Cyber Arcade</h1>
        <p className="mx-auto mt-4 max-w-xl opacity-70">Retro sounds meet code. How many beats can you catch before the glitches take you down?</p>
      </div>
      <div className="mt-10"><NeonCatch /></div>
    </main>
  );
}
