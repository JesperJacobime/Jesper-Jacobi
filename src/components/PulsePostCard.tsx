import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Copy, Eye, Share2, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { incrementFeedMetric, timeAgo, type FeedMetric, type LiveFeedPost } from "@/lib/drama-engine";
import { pulseDestination, pulseURL, sharePulse } from "@/lib/pulse";

export function PulsePostCard({ post, onUpdated, detail = false }: { post: LiveFeedPost; onUpdated: () => void; detail?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false);
  const total = post.agree_count + post.disagree_count;
  const destination = pulseDestination(post.target_path);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let recorded = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || recorded) return;
      recorded = true;
      observer.disconnect();
      try {
        const key = `pulse-view:${post.id}`;
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
      } catch { /* Session storage may be unavailable; still count this visible card once. */ }
      void incrementFeedMetric(post.id, "view").then(onUpdated).catch(() => {});
    }, { threshold: 0.5 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [post.id, onUpdated]);

  async function metric(name: FeedMetric) {
    if (busy) return;
    setBusy(true);
    try {
      const counted = await incrementFeedMetric(post.id, name);
      if (!counted) toast("You've already voted on this take.");
      onUpdated();
    }
    catch { toast.error("Sign in to vote — use the Sign in button above Live Pulse."); }
    finally { setBusy(false); }
  }
  async function share(copyOnly = false) {
    if (busy) return;
    setBusy(true);
    try {
      const services = { copy: (text: string) => navigator.clipboard.writeText(text) };
      const outcome = await sharePulse(post, !copyOnly && navigator.share
        ? { ...services, share: (data) => navigator.share(data) }
        : services);
      if (outcome === "cancelled") return;
      if (outcome === "copied") toast.success("Take and link copied");
      await incrementFeedMetric(post.id, "share");
      onUpdated();
    } catch { toast.error("Could not complete sharing. Please try again."); }
    finally { setBusy(false); }
  }
  return (
    <article ref={ref} className="min-w-0 overflow-hidden rounded-lg border border-border bg-card">
      <div className="bg-pulse-paper px-5 py-6 text-pulse-ink md:px-8 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-pulse-caption">
          <span className="font-semibold uppercase">{post.category} · {post.is_hot_take ? "Hot take" : "Pulse"}</span>
          <time dateTime={post.created_at} title={new Date(post.created_at).toUTCString()}>{timeAgo(post.created_at)}</time>
        </div>
        <p className="mt-5 max-w-[65ch] whitespace-pre-line break-words font-display text-xl font-medium leading-relaxed md:text-2xl">{post.content}</p>
        <p className="mt-6 text-sm text-pulse-caption">Analysis by <span className="font-semibold text-pulse-ink">Jesper Jacobi</span></p>
      </div>
      <div className="px-5 py-5 md:px-8 md:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>Momentum {Number(post.momentum_score).toFixed(1)}</span>
        <div className="flex gap-4">
          <span className="flex items-center gap-1" title="Views"><Eye className="size-3.5" />{post.views_count}</span>
          <span className="flex items-center gap-1" title="Votes"><ThumbsUp className="size-3.5" />{total}</span>
          <span className="flex items-center gap-1" title="Shares and copies"><Share2 className="size-3.5" />{post.shares_count}</span>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => void metric("agree")} className="min-h-11 hover:text-success"><ThumbsUp />AGREE · {post.agree_count}</Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => void metric("disagree")} className="min-h-11 hover:text-destructive"><ThumbsDown />DISAGREE · {post.disagree_count}</Button>
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => void share()} className="min-h-11"><Share2 />SHARE</Button>
        <Button size="icon" variant="ghost" disabled={busy} onClick={() => void share(true)} title="Copy take and link" aria-label="Copy take and link"><Copy /></Button>
      </div>
      {total > 0 && <p className="mt-3 text-xs text-muted-foreground">{Math.round(post.agree_count / total * 100)}% agree · {total} votes</p>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
        <Button asChild variant="link" size="sm" className="h-auto p-0"><Link to={destination}>EXPLORE {destination === "/jesper-jacobi" ? "ABOUT" : destination.slice(1).toUpperCase()}<ArrowUpRight /></Link></Button>
        {!detail && <Link to="/pulse/$slug" params={{ slug: post.slug }} className="text-muted-foreground hover:text-foreground">OPEN TAKE →</Link>}
        {detail && <a href={pulseURL(post.slug)} className="text-muted-foreground">PERMALINK</a>}
      </div>
      </div>
    </article>
  );
}