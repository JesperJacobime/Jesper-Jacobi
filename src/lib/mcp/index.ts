import { auth, defineMcp } from "@lovable.dev/mcp-js";
import getBlogPostTool from "./tools/get-blog-post";
import listBlogPostsTool from "./tools/list-blog-posts";
import listLivePulseTool from "./tools/list-live-pulse";

// Vite inlines the stable ref; the published SUPABASE_URL may be a proxy.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "jesper-jacobi",
  title: "Jesper Jacobi",
  version: "0.1.0",
  instructions: "Read Jesper Jacobi's published analyses, blog posts and Live Pulse takes. Use list_live_pulse for current momentum and list_blog_posts or get_blog_post for articles.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [listLivePulseTool, listBlogPostsTool, getBlogPostTool],
});
