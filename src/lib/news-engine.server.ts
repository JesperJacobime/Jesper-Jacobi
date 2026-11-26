import { NEWS_FEEDS, parseRss, buildPost } from "./news-engine";

/** Posts one fresh (never-seen) news item if the newest feed post is older than minAgeMs. */
export async function publishNews(minAgeMs: number): Promise<{ posted: boolean; reason?: string }> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const { data: latest } = await db.from("feed_posts").select("created_at").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (latest && Date.now() - new Date(latest.created_at).getTime() <= minAgeMs) return { posted: false, reason: "recent" };
  for (const f of [...NEWS_FEEDS].sort(() => Math.random() - 0.5)) {
    try {
      const res = await fetch(f.url, { headers: { "User-Agent": "JesperJacobi-PulseEngine/1.0" } });
      if (!res.ok) continue;
      for (const item of parseRss(await res.text())) {
        const { data: dup } = await db.from("feed_posts").select("id").eq("source_url", item.link).maybeSingle();
        if (dup) continue;
        const { error } = await db.from("feed_posts").insert(buildPost(item, f.category, f.source));
        if (!error) return { posted: true };
      }
    } catch (e) {
      console.error(`news feed ${f.source} failed`, e);
    }
  }
  // No fresh news: fall back to a template so the feed never stalls.
  const { error } = await db.rpc("publish_next_auto_post", { force: true });
  return { posted: !error, reason: "template" };
}
