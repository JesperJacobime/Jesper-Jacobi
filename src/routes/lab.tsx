import { pageStructuredData } from "@/lib/page-seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { NeonCatch } from "@/components/NeonCatch";
import { GlassBoxSlot } from "@/components/GlassBoxSlot";

export const Route = createFileRoute("/lab")({
  staticData: { sitemap: true },
  head: () => ({
    scripts: [pageStructuredData("/lab", "Lab", "CollectionPage")],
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
      <section aria-labelledby="lab-showroom-title" className="gallery-room px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-[10px] tracking-[0.2em] text-muted-foreground">EXPERIMENT 02 · 3D</p>
          <h2 id="lab-showroom-title" className="mt-3 font-editorial text-4xl">Digital showroom</h2>
          <div className="mx-auto mt-8 w-full max-w-sm"><GlassBoxSlot /></div>
        </div>
      </section>
      <nav aria-label="More in Lab" className="mx-auto max-w-6xl px-6 pb-24 pt-14">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">MORE IN LAB</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <Link to="/game" className="group rounded-2xl hairline bg-card p-7 transition hover:bg-background">
            <span className="block font-display text-lg font-semibold">Arcade</span>
            <span className="mt-1 block text-sm text-muted-foreground">Beat Catcher in full screen.</span>
          </Link>
          <Link to="/showroom" className="group rounded-2xl hairline bg-card p-7 transition hover:bg-background">
            <span className="block font-display text-lg font-semibold">Showroom</span>
            <span className="mt-1 block text-sm text-muted-foreground">Dress the 3D avatar from the wardrobe.</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
