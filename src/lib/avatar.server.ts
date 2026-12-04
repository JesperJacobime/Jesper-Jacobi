import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { avatarConfigSchema } from "./avatar";

export async function requireAvatarAdmin(db: SupabaseClient<Database>, userId: string) {
  const { data, error } = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || data !== true) throw new Error("Administrator access required.");
}

export async function publishAvatar(db: SupabaseClient<Database>, userId: string, id: string) {
  await requireAvatarAdmin(db, userId);
  const { data: project, error } = await db.from("avatar_projects").select("model_path,config,name").eq("id", id).single();
  if (error) throw error;
  if (!project.model_path) throw new Error("Upload and save a model first.");
  const { error: updateError } = await db.from("showroom_settings").update({ model_path: project.model_path, config: avatarConfigSchema.parse(project.config), edition: project.name }).eq("id", 1);
  if (updateError) throw updateError;
  return { published: true };
}