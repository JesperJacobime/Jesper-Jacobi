import { createServerFn } from "@tanstack/react-start";
import { publishNews } from "./news-engine.server";

/** Public, input-less: posts only when the feed is >6h stale. */
export const publishNewsIfStale = createServerFn({ method: "POST" }).handler(async () => {
  const r = await publishNews(6 * 60 * 60 * 1000);
  return { posted: r.posted };
});
