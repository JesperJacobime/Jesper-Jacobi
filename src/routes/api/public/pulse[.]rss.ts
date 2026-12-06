import { createFileRoute } from "@tanstack/react-router";
import { pulseRSS } from "@/lib/pulse";

export const Route = createFileRoute("/api/public/pulse.rss")({
  staticData: { sitemap: false },
  server: { handlers: { GET: async () => {
    const { listPulsePosts } = await import("@/lib/pulse.server");
    return new Response(pulseRSS(await listPulsePosts(50)), {
      headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" },
    });
  } } },
});