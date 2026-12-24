import { pageStructuredData } from "@/lib/page-seo";
import { createFileRoute } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { Header } from "@/components/Header";
import { FeedCard } from "@/components/FeedCard";
import { FEED } from "@/lib/feed";
import studio from "@/assets/studio-hero.jpg";
import dj from "@/assets/music-dj.jpg";
import vinyl from "@/assets/music-vinyl.jpg";

const SPOTIFY_ARTIST = "https://open.spotify.com/artist/7zQzfxzeQHOZiKVk7Bzo33";
const SPOTIFY_EMBED = "https://open.spotify.com/embed/artist/7zQzfxzeQHOZiKVk7Bzo33?utm_source=generator&theme=0";

const STREAMS = [
  { name: "Spotify", href: SPOTIFY_ARTIST },
  { name: "Apple Music", href: "https://music.apple.com" },
  { name: "SoundCloud", href: "https://soundcloud.com" },
  { name: "YouTube", href: "https://youtube.com" },
];

export const Route = createFileRoute("/music")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Jesper Jacobi Music — Electronic & Cyberpunk Sounds" },
      { name: "description", content: "Listen to Jesper Jacobi on Spotify and explore electronic and cyberpunk music, studio sessions and live sets." },
      { property: "og:title", content: "Jesper Jacobi Music — Electronic & Cyberpunk Sounds" },
      { property: "og:description", content: "Listen to Jesper Jacobi on Spotify and explore electronic and cyberpunk music, studio sessions and live sets." },
      { property: "og:url", content: "https://jesperjacobi.com/music" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/music" }],
    scripts: [pageStructuredData("/music", "Music", "CollectionPage"), { type: "application/ld+json", children: JSON.stringify({
      "@context": "https://schema.org", "@type": "MusicGroup",
      "@id": "https://jesperjacobi.com/jesper-jacobi#artist", name: "Jesper Jacobi",
      url: "https://jesperjacobi.com/music", sameAs: [SPOTIFY_ARTIST],
    }) }],
  }),
  component: MusicPage,
});

function SideBanner({ img, kicker, title, cta, href, accent }: { img: string; kicker: string; title: string; cta: string; href: string; accent: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="group relative block h-full min-h-[420px] overflow-hidden rounded-2xl">
      <img src={img} alt={title} loading="lazy" width={768} height={1152} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" />
      <div className="absolute bottom-0 p-6 text-night-foreground">
        <p className={`font-display text-xs font-extrabold tracking-[0.3em] ${accent}`}>{kicker}</p>
        <h3 className="mt-2 font-display text-2xl font-black">{title}</h3>
        <span className="mt-4 inline-block rounded-full border border-night-foreground/40 px-4 py-2 text-xs font-bold tracking-widest">{cta} →</span>
      </div>
    </a>
  );
}

function MusicPage() {
  const posts = FEED.filter((f) => f.cat === "Music");
  return (
    <div className="min-h-screen bg-night text-night-foreground">
      <Header />
      <section className="relative flex min-h-[80vh] items-end overflow-hidden">
        <img src={studio} alt="Jesper Jacobi's studio" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/50 to-transparent" />
        <div className="relative mx-auto w-full max-w-6xl px-6 pb-20">
          <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">IN THE STUDIO</p>
          <h1 className="mt-3 max-w-3xl font-display text-5xl font-black md:text-7xl">Jesper Jacobi Music</h1>
          <p className="mt-4 max-w-lg text-sm opacity-80 md:text-base">Electronic sounds and cyberpunk music, straight from the studio. Listen to Jesper Jacobi on Spotify and follow the latest tracks.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {STREAMS.map((s, i) => (
              <a key={s.name} href={s.href} target="_blank" rel="noreferrer"
                className={i === 0 ? "rounded-full bg-neon-pink px-6 py-3 text-sm font-bold" : "rounded-full border border-night-foreground/40 px-6 py-3 text-sm font-bold hover:border-neon-cyan hover:text-neon-cyan"}>
                {i === 0 ? "▶ Listen on " : ""}{s.name}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:items-center">
          <div>
            <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">NOW PLAYING</p>
            <h2 className="mt-3 font-display text-3xl font-black md:text-4xl">Press play — straight from Spotify</h2>
            <p className="mt-3 max-w-sm text-sm opacity-70">Listen to the latest tracks right here, then save them to your library. Every stream counts.</p>
            <a href={SPOTIFY_ARTIST} target="_blank" rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-neon-pink px-5 py-2.5 text-sm font-bold text-night-foreground transition hover:bg-neon-cyan hover:text-night">
              <Play className="h-4 w-4" /> Open my artist page
            </a>
          </div>
          <div className="overflow-hidden rounded-2xl border border-neon-cyan/30 bg-night-foreground/5 p-2">
            <iframe title="Jesper Jacobi on Spotify" src={SPOTIFY_EMBED} width="100%" height="352"
              style={{ border: 0 }} loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              className="block rounded-xl" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr_1fr]">
          <SideBanner img={dj} kicker="LIVE" title="Upcoming DJ sets" cta="SEE DATES" href="https://instagram.com" accent="text-neon-pink" />
          <div className="flex min-w-0 flex-col justify-center rounded-2xl border border-neon-cyan/30 bg-night-foreground/5 p-8 text-center">
            <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-amber">NEW RELEASE</p>
            <h2 className="mt-3 font-display text-3xl font-black md:text-4xl">Out now everywhere</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm opacity-80">Press play, save it to your library and share it with a friend — every stream helps.</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {STREAMS.map((s) => (
                <a key={s.name} href={s.href} target="_blank" rel="noreferrer" className="rounded-lg bg-night-foreground/10 py-3 text-sm font-bold hover:bg-neon-cyan hover:text-night">{s.name}</a>
              ))}
            </div>
            <form className="mt-8 flex gap-2" onSubmit={(e) => { e.preventDefault(); (e.currentTarget.querySelector("button") as HTMLButtonElement).textContent = "You're in ✓"; }}>
              <input type="email" required placeholder="Email for new releases" className="min-w-0 flex-1 rounded-full bg-night-foreground/10 px-4 py-3 text-sm outline-none placeholder:text-night-foreground/50 focus:ring-2 focus:ring-neon-pink" />
              <button className="rounded-full bg-neon-pink px-5 text-sm font-bold">Join</button>
            </form>
          </div>
          <SideBanner img={vinyl} kicker="STUDIO" title="Sessions & gear" cta="WATCH" href="https://youtube.com" accent="text-neon-amber" />
        </div>
      </section>

      {posts.length > 0 && (
        <section className="bg-background py-16 text-foreground">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="font-display text-3xl font-black">From the feed</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((f) => <FeedCard key={f.title} f={f} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
