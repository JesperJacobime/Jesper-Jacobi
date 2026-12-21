import { publicSupabase } from "@/lib/supabase-public.server";

/** Published article URLs for the sitemap; drafts stay out through the filter and the public read rule. */
export async function listPublishedPostSlugs() {
  const db = publicSupabase();
  const rows: { slug: string; updated_at: string }[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db.from("posts").select("slug,updated_at").eq("published", true).order("id").range(offset, offset + 499);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 500) break;
  }
  return rows;
}
