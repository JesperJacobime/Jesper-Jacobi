import { describe, expect, it } from "vitest";
import { getRouter } from "@/router";
import { sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";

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
});