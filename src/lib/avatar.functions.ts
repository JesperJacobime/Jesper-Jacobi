import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { avatarConfigSchema } from "./avatar";

export const getShowroom = createServerFn({ method: "GET" }).handler(async () => {
  const { publicSupabase } = await import("./supabase-public.server");
  const db = publicSupabase();
  const { data, error } = await db.from("showroom_settings").select("model_path,title,edition,config,updated_at").eq("id", 1).single();
  if (error) throw error;
  const config = avatarConfigSchema.parse(data.config);
  if (!data.model_path) return { modelUrl: "", title: data.title, edition: data.edition, config, version: data.updated_at };
  // Only the model currently selected in showroom_settings is signed, server-side.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: asset, error: assetError } = await supabaseAdmin.storage.from("avatar-studio").createSignedUrl(data.model_path, 300);
  if (assetError) throw assetError;
  return { modelUrl: asset.signedUrl, title: data.title, edition: data.edition, config, version: data.updated_at };
});

const projectSchema = z.object({
  id: z.string().uuid().nullable(), name: z.string().trim().min(1).max(120),
  model_path: z.string().regex(/^models\/[\w-]+\.glb$/).nullable(),
  photo_path: z.string().regex(/^photos\/[\w-]+\.(png|jpg|webp)$/).nullable(),
  config: avatarConfigSchema,
});

export const saveAvatarProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => projectSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireAvatarAdmin } = await import("./avatar.server");
    await requireAvatarAdmin(context.supabase, context.userId);
    const { id, ...values } = data;
    const query = id ? context.supabase.from("avatar_projects").update(values).eq("id", id) : context.supabase.from("avatar_projects").insert(values);
    const { data: project, error } = await query.select().single();
    if (error) throw error;
    return project;
  });

export const publishAvatarProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { publishAvatar } = await import("./avatar.server");
    return publishAvatar(context.supabase, context.userId, data.id);
  });