import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, ThumbsUp, ThumbsDown, Share2, TrendingUp, Instagram } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchTrendingFeed, incrementFeedMetric, publishDramaIfStale, timeAgo, type FeedMetric, type LiveFeedPost } from "@/lib/drama-engine";

const KEY = ["live_feed_posts", "trending"];

function MomentumGraph({ score }: { score: number }) {
  const pts = [8, 14, 11, 20, 18, 27, 25, 34].map((y, i) => `${i * 20},${40 - y}`).join(" ");
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 140 40" className="h-10 w-32 shrink-0" aria-hidden>
        <polyline points={pts} fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <p className="text-xs font-semibold tracking-wider text-primary">Score: {score.toFixed(1)} / RISING <TrendingUp className="inline h-3 w-3" /></p>
    </div>
  );
}

function PostCard({ p, onMetric }: { p: LiveFeedPost; onMetric: (id: string, m: FeedMetric) => void }) {
  const share = async () => {
    try { await navigator.clipboard.writeText(`${p.content}\n\nhttps://jesperjacobi.com${p.target_path}`); toast.success("Copied — paste it into your story"); }
    catch { toast.error("Could not copy"); }
    onMetric(p.id, "share");
  };
  const url = `https://jesperjacobi.com${p.target_path}`;
  const postToX = () => {
    const text = p.content.length > 200 ? `${p.content.slice(0, 197)}…` : p.content;
    const href = `https://x.com/intent/post?text=${encodeURIComponent(`${text} — Jesper Jacobi`)}&url=${encodeURIComponent(url)}&hashtags=JesperJacobi`;
    window.open(href, "_blank", "noopener,noreferrer");
    onMetric(p.id, "share");
  };
  const total = p.agree_count + p.disagree_count;
  const agreePct = total ? Math.round((p.agree_count / total) * 100) : 50;
  return (
    <article className="rounded-2xl border border-primary/15 bg-night p-5 shadow-[inset_0_1px_0_0_color-mix(in_oklab,var(--primary)_18%,transparent)] md:p-7">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <span className="min-w-0 truncate text-[11px] font-bold tracking-[0.2em] text-primary">{p.is_hot_take ? "HOT TAKE" : p.category.toUpperCase()} · {p.category.toUpperCase()}</span>
        <time className="shrink-0 text-xs text-muted-foreground">{timeAgo(p.created_at)}</time>
      </div>
      <p className="mt-4 text-base leading-relaxed text-night-foreground md:text-lg">{p.content}</p>
      <p className="mt-3 text-xs tracking-wider text-muted-foreground">Analysis by <span className="font-semibold text-primary">Jesper Jacobi</span></p>
      <div className="mt-5 h-1 overflow-hidden rounded-full bg-destructive/40" aria-label={`${agreePct}% agree`}>
        <div className="h-full bg-success" style={{ width: `${agreePct}%` }} />
      </div>
      <p className="mt-1.5 text-[11px] text-muted-foreground">{agreePct}% agree · {total} votes</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-primary/10 pt-4">
        <MomentumGraph score={Number(p.momentum_score)} />
        <div className="flex gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{p.views_count}</span>
          <span className="flex items-center gap-1"><ThumbsUp className="h-3.5 w-3.5" />{total}</span>
          <span className="flex items-center gap-1"><Share2 className="h-3.5 w-3.5" />{p.shares_count}</span>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => onMetric(p.id, "agree")} className="flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-4 py-2 text-xs font-bold text-foreground transition hover:border-success/60 hover:text-success"><ThumbsUp className="h-3.5 w-3.5" /> AGREE · {p.agree_count}</button>
        <button onClick={() => onMetric(p.id, "disagree")} className="flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-4 py-2 text-xs font-bold text-foreground transition hover:border-destructive/60 hover:text-destructive"><ThumbsDown className="h-3.5 w-3.5" /> DISAGREE · {p.disagree_count}</button>
        <button onClick={postToX} className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition hover:opacity-90"><span aria-hidden className="text-sm leading-none">𝕏</span> POST ON X</button>
        <button onClick={share} className="flex items-center gap-1.5 rounded-full border border-primary/40 px-4 py-2 text-xs font-bold text-primary transition hover:bg-primary/10"><Instagram className="h-3.5 w-3.5" /> SHARE TO STORY</button>
      </div>
    </article>
  );
}

export function LivePulseBox() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: KEY, queryFn: () => fetchTrendingFeed(3) });

  useEffect(() => {
    publishDramaIfStale().then(() => qc.invalidateQueries({ queryKey: KEY })).catch(() => {});
  }, [qc]);

  useEffect(() => {
    const ch = supabase
      .channel(`live-pulse-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "live_feed_posts" }, () => qc.invalidateQueries({ queryKey: KEY }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  const onMetric = async (id: string, m: FeedMetric) => {
    try { await incrementFeedMetric(id, m); qc.invalidateQueries({ queryKey: KEY }); }
    catch { toast.error("Could not register your vote"); }
  };

  return (
    <section className="mx-auto max-w-6xl px-6 pt-8">
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-light tracking-[0.2em]">24/7 LIVE PULSE &amp; TRAFFIC</h2>
          <span className="flex items-center gap-2 rounded-full bg-destructive/15 px-3 py-1 text-[10px] font-bold tracking-[0.25em] text-destructive">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-destructive" /></span>LIVE
          </span>
        </div>
        <div className="mt-5 grid gap-4">
          {q.isLoading && <p className="text-sm text-muted-foreground">Loading the pulse…</p>}
          {q.data?.length === 0 && <p className="text-sm text-muted-foreground">No takes yet.</p>}
          {q.data?.map((p) => <PostCard key={p.id} p={p} onMetric={onMetric} />)}
        </div>
      </div>
    </section>
  );
}
