import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_live_pulse",
  title: "List Live Pulse takes",
  description: "List Jesper Jacobi's public Live Pulse analyses, ordered by momentum.",
  inputSchema: {
    limit: z.number().int().min(1).max(20).optional().describe("Maximum number of takes to return, from 1 to 20."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Sign in with OAuth to read Live Pulse." }], isError: true };
    }
    const { data, error } = await supabaseForUser(ctx)
      .from("live_feed_posts")
      .select("id, content, category, is_hot_take, slug, target_path, momentum_score, agree_count, disagree_count, created_at")
      .order("momentum_score", { ascending: false })
      .limit(limit ?? 10);
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    const rows = (data ?? []) as Array<{
      id: string;
      content: string;
      category: string;
      is_hot_take: boolean;
      slug: string;
      target_path: string;
      momentum_score: number;
      agree_count: number;
      disagree_count: number;
      created_at: string;
    }>;
    const takes = rows.map((row) => ({
      id: row.id,
      analysis: row.content,
      category: row.category,
      isHotTake: row.is_hot_take,
      slug: row.slug,
      targetPath: row.target_path,
      momentumScore: Number(row.momentum_score),
      agreeCount: row.agree_count,
      disagreeCount: row.disagree_count,
      publishedAt: row.created_at,
      author: "Jesper Jacobi",
    }));
    return {
      content: [{ type: "text", text: `${takes.length} Live Pulse takes by Jesper Jacobi.` }],
      structuredContent: { takes },
    };
  },
});
