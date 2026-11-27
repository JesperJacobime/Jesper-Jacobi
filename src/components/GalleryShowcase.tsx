import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Play } from "lucide-react";
import vitrine from "@/assets/showcase-vitrine.jpg";

const SPOTIFY = "https://open.spotify.com/artist/7zQzfxzeQHOZiKVk7Bzo33";
const TRACKS = ["Fabiana", "American Girl", "Life in an Aquarium"];

type To = "/hack" | "/travel" | "/blog" | "/live" | "/game";
const LEFT: { title: string; sub: string; to: To }[] = [
  { title: "HACK", sub: "Security & Code", to: "/hack" },
  { title: "TRAVEL", sub: "Global Mobility", to: "/travel" },
  { title: "BLOG", sub: "Journal & Insights", to: "/blog" },
];
const RIGHT: { title: string; sub: string; to: To }[] = [
  { title: "LIVE", sub: "Film & Video Feed", to: "/live" },
  { title: "GAME", sub: "Interactive Arcade", to: "/game" },
];

const card = "glass-panel group relative block rounded-xl p-5 transition hover:-translate-y-0.5 hover:border-primary/50";

function Tile({ title, sub, to }: { title: string; sub: string; to: To }) {
  return (
    <Link to={to} className={card}>
      <h2 className="font-display text-2xl font-light tracking-wide">{title} —</h2>
      <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
      <ArrowUpRight className="absolute bottom-3 right-3 h-4 w-4 text-muted-foreground transition group-hover:text-primary" />
    </Link>
  );
}

export function GalleryShowcase() {
  return (
    <section className="gallery-room relative overflow-hidden border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-10 lg:grid-cols-[1fr_1.3fr_1fr] lg:items-center">
        <div className="order-2 flex flex-col gap-4 lg:order-1">
          {LEFT.map((t) => <Tile key={t.to} {...t} />)}
          <Link to="/jesper-jacobi" className="glass-panel mt-2 rounded-lg px-5 py-3 text-center text-xs tracking-[0.25em] transition hover:border-primary/50 hover:text-primary">
            PRIVATE INQUIRIES
          </Link>
        </div>

        <div className="order-1 relative mx-auto w-full max-w-sm lg:order-2">
          <span className="glass-panel absolute right-2 top-6 z-10 rounded-full px-3 py-1 text-[10px] tracking-[0.2em]">GALLERY WHITE</span>
          <img src={vitrine} alt="Jesper Jacobi in a spotlit glass gallery case" width={832} height={1152}
            fetchPriority="high" className="h-auto w-full [mask-image:radial-gradient(ellipse_70%_75%_at_50%_45%,black_60%,transparent_100%)]" />
          <div className="absolute bottom-[9%] left-1/2 -translate-x-1/2 text-center">
            <p className="font-display text-sm font-semibold tracking-[0.2em] text-foreground/90">JESPER JACOBI</p>
            <p className="text-[9px] tracking-[0.25em] text-muted-foreground">EDITION 01</p>
          </div>
        </div>

        <div className="order-3 flex flex-col gap-4">
          <div className={card}>
            <Link to="/music" className="block">
              <h2 className="font-display text-2xl font-light tracking-wide">MUSIC —</h2>
              <p className="mt-1 text-sm text-muted-foreground">Original Releases</p>
            </Link>
            <ul className="mt-3 divide-y divide-border/60">
              {TRACKS.map((t) => (
                <li key={t}>
                  <a href={SPOTIFY} target="_blank" rel="noreferrer" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2 text-sm hover:text-primary">
                    <span className="truncate">▸ {t}</span>
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-foreground/80 text-background"><Play className="h-2.5 w-2.5 fill-current" /></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {RIGHT.map((t) => <Tile key={t.to} {...t} />)}
          <div className="flex justify-end">
            <a href={SPOTIFY} target="_blank" rel="noreferrer" aria-label="Spotify" className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary">
              <Play className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
