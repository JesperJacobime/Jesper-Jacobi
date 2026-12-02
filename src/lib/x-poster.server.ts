/** Posts live hot takes to X with the owner's OAuth 1.0a user keys (X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET). */
const SITE = "https://jesperjacobi.com";

const enc = (s: string) =>
  encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

async function hmacSha1(key: string, data: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

function xKeys() {
  const consumerKey = process.env["X_API_KEY"];
  const consumerSecret = process.env["X_API_SECRET"];
  const token = process.env["X_ACCESS_TOKEN"];
  const tokenSecret = process.env["X_ACCESS_TOKEN_SECRET"];
  if (!consumerKey || !consumerSecret || !token || !tokenSecret) return null;
  return { consumerKey, consumerSecret, token, tokenSecret };
}

/** Builds the tweet text: take + link back, trimmed to X's 280-char limit (links count as 23). */
export function buildTweet(content: string, targetPath: string): string {
  const link = `${SITE}${targetPath.startsWith("/") ? targetPath : "/" + targetPath}`;
  const max = 280 - 24;
  const text = content.length > max ? content.slice(0, max - 1).trimEnd() + "…" : content;
  return `${text}\n${link}`;
}

async function postTweet(text: string): Promise<{ id?: string | undefined; error?: string }> {
  const k = xKeys();
  if (!k) return { error: "X keys not configured" };
  const url = "https://api.twitter.com/2/tweets";
  const oauth: Record<string, string> = {
    oauth_consumer_key: k.consumerKey,
    oauth_nonce: crypto.randomUUID().replace(/-/g, ""),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: k.token,
    oauth_version: "1.0",
  };
  const paramStr = Object.keys(oauth).sort().map((key) => `${enc(key)}=${enc(oauth[key]!)}`).join("&");
  const base = `POST&${enc(url)}&${enc(paramStr)}`;
  oauth["oauth_signature"] = await hmacSha1(`${enc(k.consumerSecret)}&${enc(k.tokenSecret)}`, base);
  const header = "OAuth " + Object.keys(oauth).sort().map((key) => `${enc(key)}="${enc(oauth[key]!)}"`).join(", ");
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: header, "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  const body = await res.text();
  if (!res.ok) {
    console.error(`X post failed [${res.status}]: ${body}`);
    return { error: `X [${res.status}]: ${body}` };
  }
  return { id: (JSON.parse(body) as { data?: { id?: string } }).data?.id };
}

/** Posts the newest not-yet-shared hot take (last 24h) to X. One per call keeps within X limits. */
export async function postPendingToX(): Promise<{ posted: boolean; reason?: string }> {
  if (!xKeys()) return { posted: false, reason: "not-configured" };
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
