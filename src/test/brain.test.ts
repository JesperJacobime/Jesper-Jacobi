import { describe, expect, it } from "vitest";
import { BRAIN_DAILY_LIMIT, buildBrainInstructions, canAsk } from "@/lib/brain";

describe("Jesper's Brain rules", () => {
  it("allows questions up to the daily limit and refuses the next one", () => {
    expect(canAsk(0)).toBe(true);
    expect(canAsk(BRAIN_DAILY_LIMIT - 1)).toBe(true);
    expect(canAsk(BRAIN_DAILY_LIMIT)).toBe(false);
  });

  it("answers only from stored knowledge and leaves empty sections out", () => {
    const text = buildBrainInstructions([{ topic: "Music", title: "Sound", content: "Stoner rock." }], [], []);
    expect(text).toContain("[Music] Sound: Stoner rock.");
    expect(text).toContain("Never invent");
    expect(text).not.toContain("JOURNAL ESSAYS");
    expect(text).not.toContain("LATEST LIVE PULSE TAKES");
  });
});
