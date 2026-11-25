import { describe, it, expect } from "vitest";
import { isFeedStale } from "@/lib/auto-engine";

describe("auto-feed 6 hour rule", () => {
  const now = Date.parse("2026-11-25T12:00:00Z");
  it("posts when feed is empty", () => expect(isFeedStale(null, now)).toBe(true));
  it("posts when newest is older than 6 hours", () => expect(isFeedStale("2026-11-25T05:59:00Z", now)).toBe(true));
  it("does not post when newest is under 6 hours old", () => expect(isFeedStale("2026-11-25T06:30:00Z", now)).toBe(false));
});
