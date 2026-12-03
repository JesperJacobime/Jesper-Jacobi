import { Header } from "@/components/Header";
import { FeedCard } from "@/components/FeedCard";
import { FEED, type Cat } from "@/lib/feed";

export function CategoryPage({
  kicker,
  title,
  text,
  cats,
}: {
  kicker: string;
  title: string;
  text: string;
  cats: Cat[];
}) {
  const items = FEED.filter((f) => cats.includes(f.cat));
  return (
    <div className="min-h-screen">
      <Header />
      <section className="bg-night py-20 text-night-foreground">
        <div className="mx-auto max-w-6xl px-6">
          <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">{kicker}</p>
          <h1 className="mt-3 font-display text-4xl font-black md:text-6xl">{title}</h1>
          <p className="mt-4 max-w-lg text-sm opacity-80 md:text-base">{text}</p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => <FeedCard key={f.title} f={f} />)}
        </div>
        {items.length === 0 && (
          <p className="max-w-2xl text-sm opacity-80 md:text-base">New stories are on the way. Meanwhile, this page is where Jesper Jacobi shares {kicker.toLowerCase()} notes: {text.charAt(0).toLowerCase() + text.slice(1)}</p>
        )}
      </section>
    </div>
  );
}
