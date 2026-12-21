import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { sitemapStaticPaths, sitemapXML, sitemapPathForLocation, type SitemapEntry } from "@/lib/sitemap";
import { pulsePath } from "@/lib/pulse";

const BASE_URL = "https://jesperjacobi.com";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        const { listPulseSlugs } = await import("@/lib/pulse.server");
        for (const post of await listPulseSlugs()) {
          const location = router.buildLocation({ to: pulsePath(post.slug) });
          const path = sitemapPathForLocation(router, location, "/pulse/$slug");
          if (path) entries.push({ path, lastmod: post.created_at });
        }
        const { listPublishedPostSlugs } = await import("@/lib/posts.server");
        for (const post of await listPublishedPostSlugs()) {
          const location = router.buildLocation({ to: "/blog/$slug", params: { slug: post.slug } });
          const path = sitemapPathForLocation(router, location, "/blog/$slug");
          if (path) entries.push({ path, lastmod: post.updated_at });
        }
        if (entries.length === 0) {
          return new Response("No pages are included in this sitemap. Check route decisions and ancestor exclusions.", {
            status: 404, headers: { "Cache-Control": "no-store" },
          });
        }
        return new Response(sitemapXML(BASE_URL, entries), {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});