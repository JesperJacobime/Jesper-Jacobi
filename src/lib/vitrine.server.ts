export async function signCurrentPortrait(): Promise<string | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const { data } = await db.from("vitrine_settings").select("portrait_url").eq("id", 1).maybeSingle();
  const path: string | null = data?.portrait_url ?? null;
  if (!path) return null;
  const signed = await supabaseAdmin.storage.from("vitrine").createSignedUrl(path, 60 * 60 * 12);
  return signed.data?.signedUrl ?? null;
}
