import { Link } from "@tanstack/react-router";
import { NAV } from "./Header";
import logo from "@/assets/jesper-jacobi-logo.png.asset.json";

export function Footer() {
  return (
    <footer className="border-t border-night-foreground/10 bg-night text-night-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <Link to="/" className="block w-fit">
          <img src={logo.url} alt="Jesper Jacobi logo" className="h-12 w-12 rounded" />
          <div className="mt-2 font-display text-sm font-extrabold tracking-[0.2em]">JESPER JACOBI</div>
          <div className="mt-1 text-[10px] tracking-[0.3em] text-neon-amber">MUSIC · MEDIA · TECH</div>
        </Link>
        <nav className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium tracking-[0.15em]">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="opacity-60 hover:opacity-100 [&.active]:text-neon-cyan [&.active]:opacity-100">
              {n.label.toUpperCase()}
            </Link>
          ))}
          <Link to="/connect" className="opacity-60 hover:opacity-100 [&.active]:text-primary [&.active]:opacity-100">
            CONNECT AN ASSISTANT
          </Link>
        </nav>
      </div>
      <div className="border-t border-night-foreground/10 py-4 text-center text-[11px] tracking-[0.2em] opacity-50">
        © {new Date().getFullYear()} JESPER JACOBI
      </div>
    </footer>
  );
}
