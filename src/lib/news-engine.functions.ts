import { createServerFn } from "@tanstack/react-start";
import { NEWS_FEEDS, parseRss, buildPost } from "./news-engine";

const SIX_HOURS = 6 * 60 * 60 * 1000;

/** Public, input-less: posts one fresh news item only when the feed is >6h stale. */
export const publishNewsIfStale = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const { data: latest } = await db.from("feed_posts").select("created_at").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (latest && Date.now() - new Date(latest.created_at).getTime() <= SIX_HOURS) return { posted: false };
  const feeds = [...NEWS_FEEDS].sort(() => Math.random() - 0.5);
  for (const f of feeds) {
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
  return { posted: false };
});
