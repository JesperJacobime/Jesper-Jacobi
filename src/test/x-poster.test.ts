import { describe, it, expect } from "vitest";
import { buildTweet } from "@/lib/x-poster.server";

describe("buildTweet", () => {
  it("keeps the take within X's 280-character limit and links back", () => {
    const t = buildTweet("a".repeat(400), "/music");
    const [text, link] = t.split("\n");
    expect(link).toBe("https://jesperjacobi.com/music");
    expect(text!.length + 24).toBeLessThanOrEqual(280);
  });
  it("leaves short takes untouched", () => {
    expect(buildTweet("Short take", "/hack")).toBe("Short take\nhttps://jesperjacobi.com/hack");
  });
});
