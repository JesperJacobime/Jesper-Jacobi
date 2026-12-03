import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_blog_posts",
  title: "List published blog posts",
  description: "List Jesper Jacobi's published blog posts without exposing drafts.",
  inputSchema: {
    limit: z.number().int().min(1).max(50).optional().describe("Maximum number of posts to return, from 1 to 50."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Sign in with OAuth to read the blog." }], isError: true };
    }
    const { data, error } = await supabaseForUser(ctx)
      .from("posts")
      .select("slug, title, category, excerpt, published_at")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .limit(limit ?? 20);
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    const rows = (data ?? []) as Array<{
      slug: string;
      title: string;
      category: string;
      excerpt: string;
      published_at: string | null;
    }>;
    const posts = rows.map((row) => ({
      slug: row.slug,
      title: row.title,
      category: row.category,
      excerpt: row.excerpt,
      publishedAt: row.published_at,
      path: `/blog/${row.slug}`,
      author: "Jesper Jacobi",
    }));
    return {
      content: [{ type: "text", text: `${posts.length} published blog posts by Jesper Jacobi.` }],
      structuredContent: { posts },
    };
  },
});
