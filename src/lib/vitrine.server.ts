import { publicSupabase } from "./supabase-public.server";

async function currentPortrait() {
  const { data, error } = await publicSupabase().from("vitrine_settings")
    .select("portrait_url, updated_at").eq("id", 1).maybeSingle();
  if (error) throw new Error("Portrait is unavailable");
  return data;
}

export async function currentPortraitUrl(): Promise<string | null> {
  const settings = await currentPortrait();
  return settings?.portrait_url
    ? `/api/public/vitrine-portrait?version=${encodeURIComponent(settings.portrait_url)}`
    : null;
}

/** Serve only the selected portrait, never a reusable storage capability. */
export async function serveCurrentPortrait(request: Request): Promise<Response> {
  const headers = { "Cache-Control": "no-store, max-age=0", "X-Content-Type-Options": "nosniff" };
  const version = new URL(request.url).searchParams.get("version");
  const missing = () => new Response("Portrait not found", { status: 404, headers });
  if (!version || version.length > 1024) return missing();
  try {
    const settings = await currentPortrait();
    if (!settings?.portrait_url || version !== settings.portrait_url) return missing();
    // The public setting authorizes this exact object only; the bucket remains private.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.storage.from("vitrine").download(settings.portrait_url);
    if (error || !data) return missing();
    const current = await currentPortrait();
    if (current?.portrait_url !== settings.portrait_url || current?.updated_at !== settings.updated_at) return missing();
    return new Response(data, { headers: { ...headers, "Content-Type": data.type || "application/octet-stream" } });
  } catch {
    return new Response("Portrait is unavailable", { status: 503, headers });
  }
}
