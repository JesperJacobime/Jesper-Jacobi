import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import logo from "@/assets/jesper-jacobi-logo.png.asset.json";

export const NAV = [
  { label: "Home", to: "/" },
  { label: "Music", to: "/music" },
  { label: "Hack", to: "/hack" },
  { label: "Travel", to: "/travel" },
  { label: "Blog", to: "/blog" },
  { label: "Live", to: "/live" },
  { label: "Game", to: "/game" },
  { label: "Jesper Jacobi", to: "/jesper-jacobi" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-night-foreground/10 bg-night text-night-foreground">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <img src={logo.url} alt="Jesper Jacobi logo" className="h-9 w-9 rounded" />
          <div>
            <div className="font-display text-sm font-extrabold tracking-[0.2em]">JESPER JACOBI</div>
            <div className="text-[10px] tracking-[0.3em] text-neon-amber">MUSIC · MEDIA · TECH</div>
          </div>
        </Link>
        <nav className="hidden items-center gap-7 text-xs font-medium tracking-[0.15em] lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="opacity-60 hover:opacity-100 [&.active]:border-b-2 [&.active]:border-neon-cyan [&.active]:pb-1 [&.active]:opacity-100"
            >
              {n.label.toUpperCase()}
            </Link>
          ))}
          <Link to="/music" className="ml-2 flex items-center gap-2 rounded-full bg-neon-cyan px-4 py-2 font-bold text-night hover:bg-neon-pink hover:text-night-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-night" /> LISTEN
          </Link>
        </nav>
        <button
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="grid h-10 w-10 place-items-center rounded border border-night-foreground/20 hover:border-neon-cyan lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-night-foreground/10 lg:hidden">
          <div className="mx-auto flex max-w-6xl flex-col px-6 py-4 text-sm font-medium tracking-[0.15em]">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="border-b border-night-foreground/5 py-3 opacity-70 hover:opacity-100 [&.active]:text-neon-cyan [&.active]:opacity-100"
              >
                {n.label.toUpperCase()}
              </Link>
            ))}
            <Link to="/music" onClick={() => setOpen(false)} className="mt-4 flex w-fit items-center gap-2 rounded-full bg-neon-cyan px-4 py-2 font-bold text-night">
              <span className="h-2 w-2 animate-pulse rounded-full bg-night" /> LISTEN
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
