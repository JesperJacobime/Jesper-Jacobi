import { createFileRoute } from "@tanstack/react-router";
import { publishNews } from "@/lib/news-engine.server";
import { postPendingToX } from "@/lib/x-poster.server";

/** Called by an external scheduler every 1-2 hours. Requires the NEWS_CRON_SECRET header. */
export const Route = createFileRoute("/api/public/news-cron")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ request }) => run(request),
      POST: async ({ request }) => run(request),
    },
  },
});

async function run(request: Request): Promise<Response> {
        const secret = process.env["NEWS_CRON_SECRET"];
        const given = request.headers.get("x-cron-secret") ?? new URL(request.url).searchParams.get("key") ?? "";
        if (!secret || given.length !== secret.length) return new Response("Unauthorized", { status: 401 });
        let diff = 0;
        for (let i = 0; i < secret.length; i++) diff |= secret.charCodeAt(i) ^ given.charCodeAt(i);
        if (diff !== 0) return new Response("Unauthorized", { status: 401 });
        // ~5h50m guard so duplicate scheduler calls don't double-post.
        const r = await publishNews(350 * 60 * 1000);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error: dramaError } = await (supabaseAdmin as any).rpc("publish_drama_post", { force: false });
        if (dramaError) console.error("drama post failed", dramaError);
        const x = await postPendingToX();
        return Response.json({ ...r, hotTake: !dramaError, x });
}
