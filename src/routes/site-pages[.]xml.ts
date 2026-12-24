import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";

/** Static public pages remain discoverable independently of Cloud content reads. */
export const Route = createFileRoute("/site-pages.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries = sitemapStaticPaths(router).map((path) => ({ path }));
        return new Response(sitemapXML("https://jesperjacobi.com", entries), {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});