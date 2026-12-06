import { describe, expect, it } from "vitest";
import { generateInfiniteQuote, generateQuoteBatch, getDailyQuote } from "@/lib/quoteEngine";

describe("Uploaded quote algorithm", () => {
  it("keeps a seeded quote deterministic", () => {
    expect(generateInfiniteQuote("jesper-2026")).toEqual(generateInfiniteQuote("jesper-2026"));
    expect(generateInfiniteQuote("jesper-2026").hashtags).toEqual(["#JesperJacobi", "#RealOverImage"]);
  });
  it("keeps today's quote constant throughout the UTC day", () => {
    expect(getDailyQuote(new Date("2026-12-06T00:00:00Z"))).toEqual(getDailyQuote(new Date("2026-12-06T23:59:59Z")));
    expect(getDailyQuote(new Date("2026-12-07T00:00:00Z"))).not.toEqual(getDailyQuote(new Date("2026-12-06T23:59:59Z")));
  });
  it("returns a unique bounded batch", () => {
    const quotes = generateQuoteBatch(30);
    expect(quotes).toHaveLength(30);
    expect(new Set(quotes.map((q) => q.text)).size).toBe(30);
    expect(() => generateQuoteBatch(-1)).toThrow();
    expect(() => generateQuoteBatch(10001)).toThrow();
  });
});