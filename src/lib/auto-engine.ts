import { supabase } from "@/integrations/supabase/client";
import { publishNewsIfStale } from "@/lib/news-engine.functions";

export const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
export const TYPING_MS = 2000;

/** True when the feed is empty or its newest post is older than 6 hours. */
export function isFeedStale(latest: string | null | undefined, now = Date.now()) {
  if (!latest) return true;
  return now - new Date(latest).getTime() > SIX_HOURS_MS;
}

export async function listFeedPosts() {
  const { data, error } = await supabase.from("feed_posts").select("*").order("created_at", { ascending: false }).limit(50);
  if (error) throw error;
  return data;
}

export async function fetchLatestFeedPost() {
  const { data, error } = await supabase.from("feed_posts").select("*").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw error;
  return data;
}

/** Publishes the next template when stale (the database re-checks the 6h rule). */
export async function autoPublishIfStale(latest: string | null | undefined) {
  if (!isFeedStale(latest)) return false;
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) return false;
    const { data: isAdmin, error } = await supabase.rpc("has_role", { _user_id: session.session.user.id, _role: "admin" });
    if (error || isAdmin !== true) return false;
    try {
      const news = await publishNewsIfStale();
      if (news.posted) return true;
    } catch (e) {
      console.error("news engine failed, falling back to templates", e);
    }
    const { data } = await supabase.rpc("publish_next_auto_post", { force: false });
    return !!(data && (data as { id?: string }).id);
  } catch {
    return false;
  }
}

export async function postNow() {
  const { error } = await supabase.rpc("publish_next_auto_post", { force: true });
  if (error) throw error;
}

export async function sendChat(conversationId: string, content: string) {
  const { data, error } = await supabase.rpc("send_chat_message", { _conversation_id: conversationId, _content: content });
  if (error) throw error;
  return data as string;
}
