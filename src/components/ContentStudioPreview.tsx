import { CONTENT_CARDS, PILLARS, STUDIO_IMAGE, cardsByPillar, type ContentCard, type StudioImage } from "@/lib/contentStudio";

function QuoteCard({ card, image }: { card: ContentCard; image: StudioImage }) {
  return (
    <article className="min-w-0">
      <div className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl hairline bg-linear-to-b from-card to-background p-6">
        {image && <img src={image.src} alt={image.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-40" />}
        <p className="relative text-[10px] tracking-[0.3em] text-muted-foreground">{card.pillar.toUpperCase()}</p>
        <blockquote className="relative font-editorial text-2xl leading-snug text-foreground sm:text-3xl">“{card.quote}”</blockquote>
        <p className="relative border-t border-border pt-3 text-[10px] tracking-[0.3em] text-muted-foreground">JESPER JACOBI · REAL OVER IMAGE</p>
      </div>
      <p className="mt-4 text-sm text-foreground">{card.caption}</p>
      <p className="mt-2 text-xs text-muted-foreground">{card.hashtags.join(" ")}</p>
      <p className="mt-3 text-xs text-muted-foreground"><span className="tracking-[0.2em]">VISUAL · </span>{card.visualDirection}</p>
      <p className="mt-2 text-[10px] tracking-[0.2em] text-muted-foreground">{card.id}</p>
    </article>
  );
}

/** Static preview of the REAL OVER IMAGE cards. Nothing here saves, sends or publishes. */
export function ContentStudioPreview({ image = STUDIO_IMAGE }: { image?: StudioImage }) {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-24">
      <p className="text-[11px] tracking-[0.3em] text-muted-foreground">CONTENT STUDIO · PREVIEW</p>
      <h1 className="mt-4 font-editorial text-4xl md:text-6xl">Real over image.</h1>
      <p className="mt-5 max-w-xl text-sm text-muted-foreground">{CONTENT_CARDS.length} quote cards across four pillars. This is a preview only: nothing is posted anywhere from this page.{image ? "" : " No portrait is selected yet, so the cards use a neutral dark background."}</p>
      {PILLARS.map((pillar) => (
        <section key={pillar} className="mt-14">
          <h2 className="text-[11px] tracking-[0.3em] text-muted-foreground">{pillar.toUpperCase()}</h2>
          <div className="mt-6 grid gap-10 sm:grid-cols-2">
            {cardsByPillar(pillar).map((card) => <QuoteCard key={card.id} card={card} image={image} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
