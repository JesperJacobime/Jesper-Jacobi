import { useCallback, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Rss } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PulsePostCard } from "@/components/PulsePostCard";
import { supabase } from "@/integrations/supabase/client";
import { fetchTrendingFeed } from "@/lib/drama-engine";
import { PULSE_RSS_PATH } from "@/lib/pulse";
import { VisitorSignIn } from "@/components/VisitorSignIn";

const KEY = ["live_feed_posts", "trending"];
export function LivePulseBox() {
  const qc = useQueryClient();
  const refreshTimer = useRef<number | null>(null);
  const q = useQuery({ queryKey: KEY, queryFn: () => fetchTrendingFeed(3), refetchInterval: 60_000 });
  const updated = useCallback(() => {
    if (refreshTimer.current !== null) window.clearTimeout(refreshTimer.current);
    refreshTimer.current = window.setTimeout(() => {
      refreshTimer.current = null;
      void qc.invalidateQueries({ queryKey: KEY });
    }, 200);
  }, [qc]);
  useEffect(() => {
    const channel = supabase.channel(`live-pulse-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "live_feed_posts" }, updated).subscribe();
    return () => {
      if (refreshTimer.current !== null) window.clearTimeout(refreshTimer.current);
      void supabase.removeChannel(channel);
    };
  }, [updated]);
  return <section className="mx-auto max-w-6xl px-6 py-12">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
      <h2 className="max-w-full font-display text-xl font-medium">24/7 LIVE PULSE &amp; TRAFFIC</h2>
      <div className="flex min-w-0 flex-wrap items-center gap-4">
        <VisitorSignIn reason="Sign in to vote Agree or Disagree on Jesper Jacobi's takes." />
        <a href={PULSE_RSS_PATH} title="Subscribe to Live Pulse RSS" aria-label="Live Pulse RSS feed" className="text-muted-foreground hover:text-primary"><Rss className="size-4" /></a>
        <span className="flex items-center gap-2 text-xs font-semibold text-primary"><span className="size-2 rounded-full bg-primary motion-safe:animate-pulse" />LIVE</span>
      </div>
    </div>
    <div className="grid gap-4">
      {q.isPending && <p className="text-sm text-muted-foreground" role="status">Loading the pulse…</p>}
      {q.isError && <div className="flex items-center gap-3 text-sm text-muted-foreground" role="alert">Live Pulse is temporarily unavailable.<Button size="sm" variant="outline" onClick={() => void q.refetch()}>Retry</Button></div>}
      {q.data?.length === 0 && <p className="text-sm text-muted-foreground">No takes yet.</p>}
      {q.data?.map((post) => <PulsePostCard key={post.id} post={post} onUpdated={updated} />)}
    </div>
  </section>;
}