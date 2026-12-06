import type { LiveFeedPost } from "@/lib/drama-engine";

export const PULSE_ORIGIN = "https://jesperjacobi.com";
export const PULSE_RSS_PATH = "/api/public/pulse.rss";
export const pulsePath = (slug: string) => `/pulse/${encodeURIComponent(slug)}`;
export const pulseURL = (slug: string) => `${PULSE_ORIGIN}${pulsePath(slug)}`;

export function pulseDestination(path: string): "/music" | "/hack" | "/travel" | "/ventures" | "/blog" | "/jesper-jacobi" {
  switch (path) {
    case "/music": case "/hack": case "/travel": case "/ventures": case "/blog": case "/jesper-jacobi": return path;
    default: return "/blog";
  }
}

type ShareServices = {
  share?: (data: { title: string; text: string; url: string }) => Promise<void>;
  copy: (text: string) => Promise<void>;
};
export async function sharePulse(post: Pick<LiveFeedPost, "content" | "slug">, services: ShareServices) {
  const url = pulseURL(post.slug);
  if (services.share) {
    try {
      await services.share({ title: "Jesper Jacobi — Live Pulse", text: post.content, url });
      return "shared" as const;
    } catch (error) {
      if (typeof error === "object" && error !== null && "name" in error && error.name === "AbortError") return "cancelled" as const;
    }
  }
  await services.copy(`${post.content}\n\n${url}`);
  return "copied" as const;
}

export function escapeXML(value: string) {
  const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

export function pulseRSS(posts: Pick<LiveFeedPost, "slug" | "content" | "category" | "created_at">[]) {
  const items = posts.map((p) => `<item><title>${escapeXML(p.content.slice(0, 100))}</title><link>${escapeXML(pulseURL(p.slug))}</link><guid isPermaLink="true">${escapeXML(pulseURL(p.slug))}</guid><description>${escapeXML(p.content)}</description><category>${escapeXML(p.category)}</category><pubDate>${new Date(p.created_at).toUTCString()}</pubDate><dc:creator>Jesper Jacobi</dc:creator></item>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Jesper Jacobi — Live Pulse</title><link>${PULSE_ORIGIN}</link><description>Jesper Jacobi's takes on music, technology and travel.</description><language>en</language><atom:link href="${PULSE_ORIGIN}${PULSE_RSS_PATH}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
}