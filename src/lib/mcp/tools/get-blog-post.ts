import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_blog_post",
  title: "Read a published blog post",
  description: "Read one of Jesper Jacobi's published blog posts by its slug.",
  inputSchema: {
    slug: z.string().min(1).max(200).describe("The published post's URL slug."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ slug }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Sign in with OAuth to read the blog." }], isError: true };
    }
    const { data, error } = await supabaseForUser(ctx)
      .from("posts")
      .select("slug, title, category, excerpt, content, published_at")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data) return { content: [{ type: "text", text: "No published post exists with that slug." }], isError: true };
    const row = data as {
      slug: string;
      title: string;
      category: string;
      excerpt: string;
      content: string;
      published_at: string | null;
    };
    const post = {
      slug: row.slug,
      title: row.title,
      category: row.category,
      excerpt: row.excerpt,
      content: row.content,
      publishedAt: row.published_at,
      path: `/blog/${row.slug}`,
      author: "Jesper Jacobi",
    };
    return {
      content: [{ type: "text", text: `${post.title}\n\n${post.content}` }],
      structuredContent: { post },
    };
  },
});
