import { publicSupabase } from "@/lib/supabase-public.server";

export async function listPulsePosts(limit = 50) {
  const { data, error } = await publicSupabase().from("live_feed_posts").select("*").order("created_at", { ascending: false }).order("id").limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function getPulsePost(slug: string) {
  const { data, error } = await publicSupabase().from("live_feed_posts").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data;
}

export async function listPulseSlugs() {
  const db = publicSupabase();
  const rows: { slug: string; created_at: string }[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db.from("live_feed_posts").select("slug,created_at").order("id").range(offset, offset + 499);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 500) break;
  }
  return rows;
}