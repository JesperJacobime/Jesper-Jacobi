import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { publishNews } from "@/lib/news-engine.server";

const rpc = vi.fn();
const latest = vi.fn();
const from = vi.fn(() => ({ select: () => ({ order: () => ({ limit: () => ({ maybeSingle: latest }) }) }) }));
const db = { rpc, from } as unknown as SupabaseClient<Database>;

beforeEach(() => { vi.resetAllMocks(); });

describe("News publishing authorization", () => {
  it("refuses non-administrators before reading or publishing", async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(publishNews(db, "ordinary-user", 21600000)).rejects.toThrow("Only administrators");
    expect(from).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledExactlyOnceWith("has_role", { _user_id: "ordinary-user", _role: "admin" });
  });
  it("fails closed when role verification fails", async () => {
    rpc.mockResolvedValue({ data: true, error: new Error("unavailable") });
    await expect(publishNews(db, "user", 21600000)).rejects.toThrow("Only administrators");
    expect(from).not.toHaveBeenCalled();
  });
  it("allows verified administrators while retaining the stale-feed gate", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    latest.mockResolvedValue({ data: { created_at: new Date().toISOString() }, error: null });
    expect(await publishNews(db, "admin-user", 21600000)).toEqual({ posted: false, reason: "recent" });
    expect(from).toHaveBeenCalledWith("feed_posts");
  });
  it("publishes through the verified caller client, not a privileged client", async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    const read = vi.fn().mockReturnValue({
      select: () => ({
        order: () => ({ limit: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
        eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }),
      insert,
    });
    const caller = { rpc: vi.fn().mockResolvedValue({ data: true, error: null }), from: read } as unknown as SupabaseClient<Database>;
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('<rss><channel><item><title>Music news</title><link>https://example.com/news</link><description>New release</description></item></channel></rss>')));
    try {
      expect(await publishNews(caller, "admin-user", 21600000)).toEqual({ posted: true });
      expect(insert).toHaveBeenCalledWith(expect.objectContaining({ source_url: "https://example.com/news", is_auto: true }));
    } finally {
      vi.unstubAllGlobals();
    }
  });
});