import { describe, it, expect } from "vitest";
import { CONTENT_CARDS, PILLARS, REQUIRED_HASHTAGS, STUDIO_IMAGE, cardsByPillar, formatPost, getCard } from "@/lib/contentStudio";

describe("REAL OVER IMAGE content studio", () => {
  it("holds 8 cards with unique stable ids", () => {
    expect(CONTENT_CARDS).toHaveLength(8);
    expect(new Set(CONTENT_CARDS.map((c) => c.id)).size).toBe(8);
  });
  it("covers every pillar and no other", () => {
    for (const pillar of PILLARS) expect(cardsByPillar(pillar).length).toBeGreaterThan(0);
    expect(PILLARS.reduce((n, p) => n + cardsByPillar(p).length, 0)).toBe(8);
  });
  it("tags every card with the brand hashtags", () => {
    for (const card of CONTENT_CARDS) for (const tag of REQUIRED_HASHTAGS) expect(card.hashtags).toContain(tag);
  });
  it("finds a card by id and returns nothing for an unknown id", () => {
    expect(getCard("roi-real-01")?.quote).toBe("Hello, my name is human.");
    expect(getCard("missing")).toBeUndefined();
  });
  it("formats a post as quote, caption, then hashtags", () => {
    const card = getCard("roi-boundaries-02")!;
    expect(formatPost(card)).toBe(`“I change the people, not the vibe.”\n\n${card.caption}\n\n${card.hashtags.join(" ")}`);
  });
  it("ships without a portrait until a real one is chosen", () => {
    expect(STUDIO_IMAGE).toBeNull();
  });
});
