import { describe, it, expect } from "vitest";
import { parseRss, buildPost } from "@/lib/news-engine";
const xml = `<rss><channel><item><title><![CDATA[AI &amp; Music]]></title><link>https://x.com/a</link><description>&lt;p&gt;Hello&lt;/p&gt;</description></item><item><title>No link</title></item></channel></rss>`;
describe("news engine", () => {
  it("parses items and skips ones without a link", () => expect(parseRss(xml)).toEqual([{ title: "AI & Music", link: "https://x.com/a", desc: "Hello" }]));
  it("builds a post that keeps the source link", () => {
    const p = buildPost({ title: "AI & Music", link: "https://x.com/a", desc: "Hello" }, "music", "Billboard");
    expect(p.source_url).toBe("https://x.com/a");
    expect(p.title).toContain("AI & Music");
  });
});
