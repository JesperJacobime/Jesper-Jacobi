import { createServerFn } from "@tanstack/react-start";
import { publishNews } from "./news-engine.server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Authenticated administrators only; writes retain the caller's row protections. */
export const publishNewsIfStale = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const r = await publishNews(context.supabase, context.userId, 6 * 60 * 60 * 1000);
  return { posted: r.posted };
});
