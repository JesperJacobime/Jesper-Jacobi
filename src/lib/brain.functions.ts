import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { BRAIN_DAILY_LIMIT, BRAIN_QUESTION_MAX, buildBrainInstructions, canAsk } from "@/lib/brain";

const Input = z.object({ question: z.string().trim().min(2).max(BRAIN_QUESTION_MAX) });

export type BrainAnswer = { answer: string; error?: string };

/** Answers a signed-in visitor from the stored brain entries, essays and latest takes. */
export const askBrain = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data, context }): Promise<BrainAnswer> => {
    const { supabase, userId } = context;
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: countError } = await supabase.from("brain_messages")
      .select("id", { count: "exact", head: true }).eq("user_id", userId).eq("role", "user").gte("created_at", since);
    if (countError) { console.error("brain count failed", countError); return { answer: "", error: "The brain is unavailable right now. Please try again." }; }
    if (!canAsk(count ?? 0)) return { answer: "", error: `You've reached today's limit of ${BRAIN_DAILY_LIMIT} questions. Come back tomorrow.` };

    const { data: history } = await supabase.from("brain_messages").select("role,content")
      .eq("user_id", userId).order("created_at", { ascending: false }).limit(8);
    const { error: saveError } = await supabase.from("brain_messages").insert({ user_id: userId, role: "user", content: data.question });
    if (saveError) { console.error("brain save failed", saveError); return { answer: "", error: "The brain is unavailable right now. Please try again." }; }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [entries, essays, takes] = await Promise.all([
      supabaseAdmin.from("brain_entries").select("topic,title,content").eq("active", true).order("sort_order").limit(80),
      supabase.from("posts").select("title,excerpt").eq("published", true).order("published_at", { ascending: false }).limit(8),
      supabase.from("live_feed_posts").select("content").order("created_at", { ascending: false }).limit(5),
    ]);
    if (entries.error) { console.error("brain entries failed", entries.error); return { answer: "", error: "The brain is unavailable right now. Please try again." }; }

    const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    let answer = "";
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: buildBrainInstructions(entries.data ?? [], essays.data ?? [], (takes.data ?? []).map((t) => t.content)),
        input: [
          ...(history ?? []).reverse().map((m) => ({ role: m.role === "assistant" ? "assistant" as const : "user" as const, content: m.content })),
          { role: "user" as const, content: data.question },
        ],
      });
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") answer += event.delta;
      }
    } catch (e) {
      if (e instanceof GatewayError) console.error("brain gateway error", e.code, e.httpStatus, e.ids);
      else console.error("brain failed", e);
      if (!answer) return { answer: "", error: "The brain could not answer right now. Please try again in a moment." };
    }
    answer = answer.trim();
    if (!answer) return { answer: "", error: "The brain had no answer for that. Try asking differently." };
    const { error: replyError } = await supabaseAdmin.from("brain_messages").insert({ user_id: userId, role: "assistant", content: answer.slice(0, 8000) });
    if (replyError) console.error("brain reply save failed", replyError);
    return { answer };
  });
