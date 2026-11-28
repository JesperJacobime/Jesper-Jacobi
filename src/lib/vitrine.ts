import { supabase } from "@/integrations/supabase/client";

export type VitrineLight = "white" | "champagne" | "noir";
export type VitrineSettings = { portrait_path: string | null; portrait_url: string | null; light: VitrineLight; depth: number; life: number };

const db = supabase as any;
const BUCKET = "vitrine";

export async function getVitrineSettings(): Promise<VitrineSettings | null> {
  const { data, error } = await db.from("vitrine_settings").select("portrait_url, light, depth, life").eq("id", 1).maybeSingle();
  if (error || !data) return null;
  const path: string | null = data.portrait_url;
  let url: string | null = null;
  if (path) {
    const signed = await supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 60 * 24);
    url = signed.data?.signedUrl ?? null;
  }
  return { portrait_path: path, portrait_url: url, light: data.light, depth: data.depth, life: data.life };
}

export async function uploadVitrinePortrait(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file");
  if (file.size > 10 * 1024 * 1024) throw new Error("Image must be under 10 MB");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `portrait-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
  if (error) throw error;
  return path;
}

export async function saveVitrineSettings(s: { portrait_url: string | null; light: VitrineLight; depth: number; life: number }) {
  const { error } = await db.from("vitrine_settings").upsert({ id: 1, ...s });
  if (error) throw error;
}
