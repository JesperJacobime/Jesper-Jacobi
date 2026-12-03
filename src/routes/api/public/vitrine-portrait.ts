import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/vitrine-portrait")({
  staticData: { sitemap: false },
  server: { handlers: { GET: async ({ request }) => {
    const { serveCurrentPortrait } = await import("@/lib/vitrine.server");
    return serveCurrentPortrait(request);
  } } },
});