import { describe, expect, it } from "vitest";
import { getRouter } from "@/router";
import { sitemapStaticPaths, sitemapXML, sitemapPathForLocation } from "@/lib/sitemap";

describe("Public page discovery", () => {
  it("includes all twelve public pages and excludes the sitemap endpoint", () => {
    expect(sitemapStaticPaths(getRouter())).toEqual(["/", "/blog", "/contact", "/game", "/hack", "/jesper-jacobi", "/lab", "/live", "/music", "/showroom", "/travel", "/ventures"]);
  });

  it("uses the public domain without invented modification dates", () => {
    const xml = sitemapXML("https://jesperjacobi.com", [{ path: "/music" }]);
    expect(xml).toContain("<loc>https://jesperjacobi.com/music</loc>");
    expect(xml).not.toContain("<lastmod>");
  });

  it("rejects external URLs", () => {
    expect(() => sitemapXML("https://jesperjacobi.com", [{ path: "//example.com/music" }])).toThrow("Invalid sitemap path");
  });

  it("includes concrete public Pulse URLs but not unmatched or private paths", () => {
    const router = getRouter();
    const path = sitemapPathForLocation(router, router.buildLocation({ to: "/pulse/$slug", params: { slug: "a-published-take" } }), "/pulse/$slug");
    expect(path).toBe("/pulse/a-published-take");
    expect(sitemapPathForLocation(router, { pathname: "/admin", publicHref: "/admin" }, "/admin")).toBeUndefined();
    expect(sitemapPathForLocation(router, { pathname: "/does-not-exist", publicHref: "/does-not-exist" }, "/pulse/$slug")).toBeUndefined();
  });
});