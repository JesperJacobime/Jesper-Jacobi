import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { NeonCatch } from "@/components/NeonCatch";

export const Route = createFileRoute("/lab")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Lab — Experiments by Jesper Jacobi" },
      { name: "description", content: "Games, interactive experiments and creative coding prototypes by Jesper Jacobi." },
      { property: "og:title", content: "Lab — Experiments by Jesper Jacobi" },
      { property: "og:description", content: "Games, interactive experiments and creative coding prototypes by Jesper Jacobi." },
      { property: "og:url", content: "https://jesperjacobi.com/lab" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/lab" }],
  }),
  component: Lab,
});

function Lab() {
  return (
    <div className="min-h-screen">
      <Header />
      <section className="mx-auto max-w-6xl px-6 pt-20">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">LAB / EXPERIMENTS</p>
        <h1 className="reveal mt-4 font-editorial text-5xl md:text-7xl">Play, prototype, test.</h1>
        <p className="mt-6 max-w-xl text-muted-foreground">Games, creative coding and digital prototypes. First up: Beat Catcher. More experiments land here over time — try the live terminal on <Link to="/hack" className="underline underline-offset-4">Hack</Link>, or dress the 3D avatar in the <Link to="/showroom" className="underline underline-offset-4">Showroom</Link>.</p>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="rounded-2xl hairline bg-card p-4 md:p-8">
          <div className="mb-6 flex items-center justify-between text-[10px] tracking-[0.2em] text-muted-foreground"><span>EXPERIMENT 01 · GAME</span><Link to="/game" className="hover:text-foreground">FULL SCREEN →</Link></div>
          <NeonCatch />
        </div>
      </section>
    </div>
  );
}
