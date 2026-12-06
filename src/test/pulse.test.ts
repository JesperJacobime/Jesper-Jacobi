import { describe, expect, it, vi } from "vitest";
import { pulseDestination, pulseRSS, pulseURL, sharePulse } from "@/lib/pulse";

const post = { content: "Music & code <matter>", slug: "music-code", category: "Music", created_at: "2026-12-06T04:38:00Z" };
describe("Pulse distribution", () => {
  it("shares the individual take, not the category homepage", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const copy = vi.fn();
    expect(await sharePulse(post, { share, copy })).toBe("shared");
    expect(share).toHaveBeenCalledWith({ title: "Jesper Jacobi — Live Pulse", text: post.content, url: "https://jesperjacobi.com/pulse/music-code" });
    expect(copy).not.toHaveBeenCalled();
  });
  it("does not count a cancelled share as successful", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("Cancelled", "AbortError"));
    const copy = vi.fn();
    expect(await sharePulse(post, { share, copy })).toBe("cancelled");
    expect(copy).not.toHaveBeenCalled();
  });
  it("falls back to copying when native sharing is unavailable", async () => {
    const copy = vi.fn().mockResolvedValue(undefined);
    expect(await sharePulse(post, { copy })).toBe("copied");
    expect(copy).toHaveBeenCalledWith(`${post.content}\n\n${pulseURL(post.slug)}`);
  });
  it("propagates clipboard failure rather than reporting success", async () => {
    await expect(sharePulse(post, { copy: vi.fn().mockRejectedValue(new Error("denied")) })).rejects.toThrow("denied");
  });
  it("never funnels visitors to an untrusted external URL", () => {
    expect(pulseDestination("https://example.com")).toBe("/blog");
    expect(pulseDestination("/music")).toBe("/music");
  });
  it("syndicates real publication dates and escapes untrusted text", () => {
    const rss = pulseRSS([post]);
    expect(rss).toContain("Sun, 06 Dec 2026 04:38:00 GMT");
    expect(rss).toContain("Music &amp; code &lt;matter&gt;");
    expect(rss).toContain("https://jesperjacobi.com/pulse/music-code");
    expect(rss).not.toContain("<matter>");
  });
});