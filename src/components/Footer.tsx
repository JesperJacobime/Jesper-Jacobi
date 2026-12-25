import { Link } from "@tanstack/react-router";
import { NAV, SECONDARY } from "./Header";
import logo from "@/assets/jesper-jacobi-logo.webp.asset.json";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link to="/" className="flex w-fit items-center gap-3">
            <img src={logo.url} alt="Jesper Jacobi logo" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-lg" />
            <span className="font-display text-sm font-semibold tracking-[0.2em]">JESPER JACOBI</span>
          </Link>
          <p className="mt-5 font-editorial text-3xl">Beyond boundaries.</p>
          <p className="mt-2 text-xs tracking-[0.2em] text-muted-foreground">MUSIC · TECHNOLOGY · INNOVATION · BUSINESS</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-3 text-xs tracking-[0.18em]">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="w-fit text-muted-foreground hover:text-foreground">{n.label.toUpperCase()}</Link>
          ))}
        </nav>
        <nav aria-label="More" className="flex flex-col gap-3 text-xs tracking-[0.18em]">
          {SECONDARY.map((n) => (
            <Link key={n.to} to={n.to} className="w-fit text-muted-foreground hover:text-foreground">{n.label.toUpperCase()}</Link>
          ))}
          <Link to="/travel" className="w-fit text-muted-foreground hover:text-foreground">TRAVEL</Link>
          <Link to="/admin" search={{ next: "" }} className="w-fit text-muted-foreground hover:text-foreground">ADMIN</Link>
          <Link to="/contact" className="mt-3 w-fit rounded-full hairline px-4 py-2 text-foreground hover:bg-card">WORK WITH JESPER →</Link>
        </nav>
      </div>
      <div className="border-t border-border py-5 text-center text-[11px] tracking-[0.2em] text-muted-foreground">
        © {new Date().getFullYear()} JESPER JACOBI
      </div>
    </footer>
  );
}
