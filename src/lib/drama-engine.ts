import { recordFeedMetric, recordFeedVote } from "@/lib/feed-metric.functions";
import { supabase } from "@/integrations/supabase/client";

export interface LiveFeedPost {
  id: string;
  content: string;
  category: string;
  is_hot_take: boolean;
  seo_keywords: string[];
  slug: string;
  target_path: string;
  momentum_score: number;
  agree_count: number;
  disagree_count: number;
  views_count: number;
  shares_count: number;
  created_at: string;
}

const db = supabase;

/** Most "trending" posts, ordered by momentum_score. */
export async function fetchTrendingFeed(limit = 3): Promise<LiveFeedPost[]> {
  const { data, error } = await db.from("live_feed_posts").select("*").order("created_at", { ascending: false }).order("momentum_score", { ascending: false }).limit(limit);
  if (error) throw error;
  return (data ?? []) as LiveFeedPost[];
}

export type FeedMetric = "agree" | "disagree" | "view" | "share" | "dwell";

export async function incrementFeedMetric(postId: string, metric: FeedMetric) {
  if (metric === "agree" || metric === "disagree") {
    const r = await recordFeedVote({ data: { postId, metric } });
    return r.counted;
  }
  const r = await recordFeedMetric({ data: { postId, metric } });
  return r.counted;
}

export function timeAgo(iso: string, now = Date.now()) {
  const s = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

