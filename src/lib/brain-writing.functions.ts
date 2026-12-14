import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildBrainInstructions } from "@/lib/brain";
import { BRAIN_TOPICS, BrainDraft } from "@/lib/brain-writing";

/** Admin-only generation. Always returns a draft: no automatic publishing or queued AI spend. */
export const generateBrainDraft = createServerFn({ method: "POST" })
 .middleware([requireSupabaseAuth])
 .inputValidator((d: unknown) => z.object({ kind: z.enum(["pulse", "journal"]), topic: z.enum(BRAIN_TOPICS), brief: z.string().trim().min(5).max(2000) }).parse(d))
 .handler(async ({ data, context }): Promise<{ draft?: BrainDraft; error?: string }> => {
   const { data: admin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
   if (error || !admin) throw new Error("Administrator access required");
   const { data: entries, error: readError } = await context.supabase.from("brain_entries").select("topic,title,content").eq("active", true).order("sort_order").limit(80);
   if (readError) return { error: "Couldn't load the brain. Please try again." };
   const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
   let output = "";
   try {
     const stream = await streamResponse({
       model: "openai/gpt-6-astra",
       instructions: `${buildBrainInstructions(entries ?? [], [], [])}\nYou are now drafting content for Jesper to review. Write in English, in the first person. ${data.kind === "pulse" ? "Create one provocative but grounded Live Pulse take, 50–100 words. No invented news, hashtags or current events." : "Create a 500–700 word Journal essay. Use plain text paragraphs, not markdown. No fabricated autobiographical details."} Return title, excerpt (one sentence) and content.`,
       input: [{ role: "user", content: `Topic: ${data.topic}\nBrief: ${data.brief}` }],
       text: { format: { type: "json_schema", name: "brain_draft", strict: true, schema: { type: "object", additionalProperties: false, required: ["title", "excerpt", "content"], properties: { title: { type: "string" }, excerpt: { type: "string" }, content: { type: "string" } } } } },
     });
     for await (const e of stream) if (e.type === "response.output_text.delta") output += e.delta;
     return { draft: BrainDraft.parse(JSON.parse(output)) };
   } catch (e) {
     if (e instanceof GatewayError) console.error("brain draft gateway error", e.code, e.ids);
     else console.error("brain draft failed", e);
     return { error: "Couldn't finish the draft. Your brief is still here. Try again later." };
   }
 });
