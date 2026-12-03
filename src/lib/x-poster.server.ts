/** Posts live hot takes to X with the owner's OAuth 2.0 user access token (X_ACCESS_TOKEN, Bearer). */
const SITE = "https://jesperjacobi.com";

function xToken(): string | null {
  return process.env["X_ACCESS_TOKEN"] || null;
}

/** Builds the tweet text: take + link back, trimmed to X's 280-char limit (links count as 23). */
export function buildTweet(content: string, targetPath: string): string {
  const link = `${SITE}${targetPath.startsWith("/") ? targetPath : "/" + targetPath}`;
  const max = 280 - 24;
  const text = content.length > max ? content.slice(0, max - 1).trimEnd() + "…" : content;
  return `${text}\n${link}`;
}

async function postTweet(text: string): Promise<{ id?: string | undefined; error?: string }> {
  const token = xToken();
  if (!token) return { error: "X token not configured" };
  const res = await fetch("https://api.twitter.com/2/tweets", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  const body = await res.text();
  if (!res.ok) {
    console.error(`X post failed [${res.status}]: ${body}`);
    return { error: `X [${res.status}]` };
  }
  return { id: (JSON.parse(body) as { data?: { id?: string } }).data?.id };
}

/** Posts the newest not-yet-shared hot take (last 24h) to X. One per call keeps within X limits. */
export async function postPendingToX(): Promise<{ posted: boolean; reason?: string }> {
  if (!xToken()) return { posted: false, reason: "not-configured" };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { data: post } = await db
    .from("live_feed_posts")
    .select("id, content, target_path")
    .is("x_posted_at", null)
    .eq("is_hot_take", true)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!post) return { posted: false, reason: "nothing-new" };
  const r = await postTweet(buildTweet(post.content, post.target_path));
  if (r.error) return { posted: false, reason: r.error };
  await db.from("live_feed_posts").update({ x_posted_at: new Date().toISOString(), x_post_id: r.id ?? null }).eq("id", post.id);
  return { posted: true };
}
