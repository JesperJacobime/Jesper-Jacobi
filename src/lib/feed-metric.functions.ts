import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const Input = z.object({
  postId: z.string().uuid(),
  metric: z.enum(["view", "share", "dwell"]),
});

/** Records one reaction per visitor, post and metric; counters update only for a first reaction. */
export const recordFeedMetric = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const { getRequestIP, getRequestHeader } = await import("@tanstack/react-start/server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
    const ua = getRequestHeader("user-agent") ?? "";
    const salt = process.env["SUPABASE_URL"] ?? "jj";
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}|${ip}|${ua}`));
    const voterHash = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
    const { data: counted, error } = await supabaseAdmin.rpc("record_feed_metric", {
      _post_id: data.postId, _metric: data.metric, _voter_hash: voterHash,
    });
    if (error) { console.error("record_feed_metric failed", error); return { counted: false }; }
    return { counted: counted === true };
  });

const VoteInput = z.object({ postId: z.string().uuid(), metric: z.enum(["agree", "disagree"]) });

/** Agree/disagree votes require a signed-in account and count once per account and post. */
export const recordFeedVote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => VoteInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: counted, error } = await supabaseAdmin.rpc("record_feed_metric", {
      _post_id: data.postId, _metric: data.metric, _voter_hash: `user:${context.userId}`,
    });
    if (error) { console.error("record_feed_vote failed", error); return { counted: false }; }
    return { counted: counted === true };
  });
