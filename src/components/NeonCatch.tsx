import { useEffect, useRef, useState } from "react";

type Drop = { x: number; y: number; v: number; bad: boolean };
const W = 600, H = 400, PW = 80;

export function NeonCatch() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [best, setBest] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setBest(Number(localStorage.getItem("neon-best") || 0));
  }, []);

  useEffect(() => {
    if (!running) return;
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const css = getComputedStyle(c);
    const cyan = css.getPropertyValue("--neon-cyan") || "cyan";
    const pink = css.getPropertyValue("--neon-pink") || "magenta";
    const amber = css.getPropertyValue("--neon-amber") || "orange";
    let px = W / 2, drops: Drop[] = [], s = 0, l = 3, t = 0, raf = 0;
    const keys: Record<string, boolean> = {};
    const kd = (e: KeyboardEvent) => { keys[e.key] = true; if (e.key.startsWith("Arrow")) e.preventDefault(); };
    const ku = (e: KeyboardEvent) => { keys[e.key] = false; };
    const mv = (e: PointerEvent) => { const r = c.getBoundingClientRect(); px = ((e.clientX - r.left) / r.width) * W; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku); c.addEventListener("pointermove", mv);
    const loop = () => {
      t++;
      if (keys["ArrowLeft"]) px -= 7; if (keys["ArrowRight"]) px += 7;
      px = Math.max(PW / 2, Math.min(W - PW / 2, px));
      if (t % Math.max(14, 40 - Math.floor(s / 5)) === 0)
        drops.push({ x: 20 + Math.random() * (W - 40), y: -10, v: 2 + Math.random() * 2 + s / 40, bad: Math.random() < 0.25 });
      ctx.fillStyle = "rgba(5,5,15,0.35)"; ctx.fillRect(0, 0, W, H);
      ctx.shadowBlur = 16;
      drops = drops.filter((d) => {
        d.y += d.v;
        ctx.fillStyle = ctx.shadowColor = d.bad ? pink : amber;
        ctx.beginPath(); ctx.arc(d.x, d.y, 9, 0, Math.PI * 2); ctx.fill();
        if (d.y > H - 30 && d.y < H - 10 && Math.abs(d.x - px) < PW / 2 + 6) {
          if (d.bad) l--; else s++;
          setScore(s); setLives(l); return false;
        }
        if (d.y > H + 10) { if (!d.bad) { l--; setLives(l); } return false; }
        return true;
      });
      ctx.fillStyle = ctx.shadowColor = cyan;
      ctx.fillRect(px - PW / 2, H - 22, PW, 8);
      ctx.shadowBlur = 0;
      if (l <= 0) {
        setRunning(false);
        setBest((b) => { const n = Math.max(b, s); localStorage.setItem("neon-best", String(n)); return n; });
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    ctx.fillStyle = "#05050f"; ctx.fillRect(0, 0, W, H);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); c.removeEventListener("pointermove", mv); };
  }, [running]);

  const start = () => { setScore(0); setLives(3); setRunning(true); };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex justify-between font-display text-xs font-bold tracking-[0.2em]">
        <span className="text-neon-amber">SCORE {score}</span>
        <span className="text-neon-pink">LIVES {"♥".repeat(Math.max(0, lives))}</span>
        <span className="text-neon-cyan">BEST {best}</span>
      </div>
      <div className="relative overflow-hidden rounded-lg border border-neon-cyan/40 shadow-[0_0_40px_-10px_var(--neon-cyan)]">
        <canvas ref={canvas} width={W} height={H} className="block w-full touch-none bg-night" />
        {!running && (
          <div className="absolute inset-0 grid place-items-center bg-night/80 text-center">
            <div>
              <div className="font-display text-2xl font-black tracking-[0.15em] text-neon-cyan">
                {score > 0 || lives <= 0 ? "GAME OVER" : "BEAT CATCHER"}
              </div>
              <p className="mt-2 text-sm opacity-70">Catch the gold beats, dodge the pink glitches.<br />Mouse, finger or arrow keys.</p>
              <button onClick={start} className="mt-5 rounded-full border border-neon-cyan px-6 py-2 font-display text-xs font-bold tracking-[0.2em] text-neon-cyan hover:bg-neon-cyan hover:text-night">
                {score > 0 || lives <= 0 ? "PLAY AGAIN" : "START"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
