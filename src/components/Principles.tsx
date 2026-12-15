import { PRINCIPLES } from "@/lib/principles";

export function Principles({ className = "" }: { className?: string }) {
  return (
    <section aria-labelledby="principles-heading" className={className}>
      <p className="text-[11px] tracking-[0.3em] text-muted-foreground">BOUNDARIES MATRIX</p>
      <h2 id="principles-heading" className="mt-3 font-editorial text-4xl md:text-5xl">Jesper's principles</h2>
      <p className="mt-4 max-w-xl text-muted-foreground">Six rules Jesper Jacobi works by. They are his own — not advice for anyone else.</p>
      <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl hairline bg-border sm:grid-cols-2 lg:grid-cols-3">
        {PRINCIPLES.map((p) => (
          <li key={p.n} className="bg-background p-7">
            <p className="text-[11px] tracking-[0.3em] text-muted-foreground">{p.n}</p>
            <h3 className="mt-4 font-display text-lg font-semibold">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
