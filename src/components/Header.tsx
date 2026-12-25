import { Link } from "@tanstack/react-router";
import { Menu, X, Radio } from "lucide-react";
import { useState } from "react";
import logo from "@/assets/jesper-jacobi-logo.webp.asset.json";

export const NAV = [
  { label: "Home", to: "/" },
  { label: "Music", to: "/music" },
  { label: "Hack", to: "/hack" },
  { label: "Ventures", to: "/ventures" },
  { label: "Playbook", to: "/blog" },
  { label: "About", to: "/jesper-jacobi" },
] as const;

export const SECONDARY = [
  { label: "Live", to: "/live" },
  { label: "Lab", to: "/lab" },
  { label: "Contact", to: "/contact" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 px-4 pt-3 text-foreground">
      <div className="glass-panel mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl px-5 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
          <img src={logo.url} alt="Jesper Jacobi logo" width={36} height={36} className="h-9 w-9 shrink-0 rounded-lg" />
          <div className="min-w-0">
            <div className="truncate font-display text-sm font-semibold tracking-[0.18em]">JESPER JACOBI</div>
            <div className="truncate text-[10px] tracking-[0.3em] text-muted-foreground">BEYOND BOUNDARIES</div>
          </div>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-[11px] font-medium tracking-[0.18em] lg:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="relative py-1 text-muted-foreground transition hover:text-foreground [&.active]:text-foreground [&.active]:after:absolute [&.active]:after:inset-x-0 [&.active]:after:-bottom-1 [&.active]:after:h-px [&.active]:after:bg-primary">
              {n.label.toUpperCase()}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link to="/live" aria-label="Live" className="flex items-center gap-1.5 rounded-full hairline px-3 py-1.5 text-[10px] tracking-[0.2em] text-muted-foreground transition hover:text-foreground [&.active]:text-foreground">
            <Radio className="h-3.5 w-3.5" /> LIVE
          </Link>
          <Link to="/lab" className="rounded-full hairline px-3 py-1.5 text-[10px] tracking-[0.2em] text-muted-foreground transition hover:text-foreground [&.active]:text-foreground">LAB</Link>
          <Link to="/contact" className="rounded-full bg-primary px-4 py-1.5 text-[10px] font-semibold tracking-[0.2em] text-primary-foreground transition hover:bg-foreground">CONTACT</Link>
        </div>
        <button aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full hairline lg:hidden">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile" className="glass-panel mx-auto mt-2 max-w-6xl rounded-2xl px-6 py-4 lg:hidden">
          {[...NAV, ...SECONDARY].map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: n.to === "/" }}
              className="block border-b border-border/50 py-3.5 text-sm tracking-[0.18em] text-muted-foreground last:border-0 [&.active]:text-foreground">
              {n.label.toUpperCase()}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
