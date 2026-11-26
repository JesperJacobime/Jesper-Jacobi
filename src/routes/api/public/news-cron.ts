import { createFileRoute } from "@tanstack/react-router";
import { publishNews } from "@/lib/news-engine.server";

/** Called by an external scheduler every hour. Requires the NEWS_CRON_SECRET header. */
export const Route = createFileRoute("/api/public/news-cron")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["NEWS_CRON_SECRET"];
        const given = request.headers.get("x-cron-secret") ?? "";
        if (!secret || given.length !== secret.length) return new Response("Unauthorized", { status: 401 });
        let diff = 0;
        for (let i = 0; i < secret.length; i++) diff |= secret.charCodeAt(i) ^ given.charCodeAt(i);
        if (diff !== 0) return new Response("Unauthorized", { status: 401 });
        // 50 min guard so duplicate scheduler calls within the hour don't double-post.
        const r = await publishNews(50 * 60 * 1000);
        return Response.json(r);
      },
    },
  },
});
