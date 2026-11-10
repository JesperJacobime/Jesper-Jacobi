import { IMG, type FeedItem } from "@/lib/feed";

export function FeedCard({ f }: { f: FeedItem }) {
  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img src={IMG[f.cat]} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-neon-pink px-2.5 py-0.5 text-[10px] font-semibold tracking-widest text-night-foreground">
          {f.cat.toUpperCase()}
        </span>
        {f.badge && (
          <span className="absolute right-3 top-3 rounded-full bg-card px-2.5 py-0.5 text-[10px] font-semibold">{f.badge}</span>
        )}
      </div>
      <div className="p-4">
        <p className="text-[11px] text-muted-foreground">{f.date}</p>
        <h3 className="mt-1 font-bold leading-snug">{f.title}</h3>
        {f.code && (
          <p className="mt-2 inline-block rounded border border-dashed border-neon-cyan px-2 py-0.5 font-mono text-xs">Code: {f.code}</p>
        )}
        <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
        <span className="mt-3 inline-block text-xs font-semibold text-neon-cyan">{f.cat === "Deal" ? "Visit →" : "View →"}</span>
      </div>
    </article>
  );
}
