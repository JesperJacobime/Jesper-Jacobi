import { describe, expect, it } from "vitest";
import { getRouter } from "@/router";
import { sitemapPathForLocation } from "@/lib/sitemap";
import { POST_CATS, categoryPage, postSeo } from "@/lib/posts";

describe("Article search settings", () => {
  it("accepts a search title of at most 60 characters and flags a longer one", () => {
    expect(postSeo({ title: "Why I build in public", category: "Business", excerpt: "" }).titleOk).toBe(true);
    const long = postSeo({ title: "A".repeat(45), category: "Business", excerpt: "" });
    expect(long.title.length).toBe(61);
    expect(long.titleOk).toBe(false);
  });

  it("accepts a summary of 70 to 160 characters as the search description", () => {
    expect(postSeo({ title: "T", category: "Music", excerpt: "x".repeat(70) }).descriptionOk).toBe(true);
    expect(postSeo({ title: "T", category: "Music", excerpt: "x".repeat(160) }).descriptionOk).toBe(true);
    expect(postSeo({ title: "T", category: "Music", excerpt: "x".repeat(69) }).descriptionOk).toBe(false);
    expect(postSeo({ title: "T", category: "Music", excerpt: "x".repeat(161) }).descriptionOk).toBe(false);
    expect(postSeo({ title: "T", category: "Music", excerpt: "" }).descriptionOk).toBe(false);
  });

  it("sends every category on to its section of the site", () => {
    expect(categoryPage("Music").to).toBe("/music");
    expect(categoryPage("Technology").to).toBe("/hack");
    expect(categoryPage("Business").to).toBe("/ventures");
    expect(categoryPage("Travel").to).toBe("/travel");
    expect(categoryPage("Unknown").to).toBe("/blog");
    for (const c of POST_CATS) expect(categoryPage(c).to).not.toBe("/blog");
  });

  it("lists a published article address in the sitemap", () => {
    const router = getRouter();
    const location = router.buildLocation({ to: "/blog/$slug", params: { slug: "my-article" } });
    expect(sitemapPathForLocation(router, location, "/blog/$slug")).toBe("/blog/my-article");
  });
});
