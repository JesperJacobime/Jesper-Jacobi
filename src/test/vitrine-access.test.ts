import { beforeEach, describe, expect, it, vi } from "vitest";
import { Blob as NodeBlob } from "node:buffer";

const mocks = vi.hoisted(() => ({ read: vi.fn(), download: vi.fn() }));
vi.mock("@/lib/supabase-public.server", () => ({ publicSupabase: () => ({
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mocks.read }) }) }),
}) }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {
  storage: { from: () => ({ download: mocks.download }) },
} }));
import { currentPortraitUrl, serveCurrentPortrait } from "@/lib/vitrine.server";

const selected = { data: { portrait_url: "current.png", updated_at: "2026-12-03T02:16:00Z" }, error: null };
const request = (version: string) => new Request(`https://jesperjacobi.com/api/public/vitrine-portrait?version=${encodeURIComponent(version)}`);

beforeEach(() => {
  vi.resetAllMocks();
  mocks.read.mockResolvedValue(selected);
  mocks.download.mockResolvedValue({ data: new NodeBlob(["portrait"], { type: "image/png" }), error: null });
});

describe("Current portrait access", () => {
  it("returns a same-origin image URL, not a storage capability", async () => {
    expect(await currentPortraitUrl()).toBe("/api/public/vitrine-portrait?version=current.png");
    expect(mocks.download).not.toHaveBeenCalled();
  });
  it("serves the selected portrait without browser or shared caching", async () => {
    const response = await serveCurrentPortrait(request("current.png"));
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    expect(await response.text()).toBe("portrait");
  });
  it("rejects a replaced portrait URL before accessing private storage", async () => {
    expect((await serveCurrentPortrait(request("old.png"))).status).toBe(404);
    expect(mocks.download).not.toHaveBeenCalled();
  });
  it("rejects withdrawn portraits", async () => {
    mocks.read.mockResolvedValue({ data: { portrait_url: null, updated_at: "later" }, error: null });
    expect(await currentPortraitUrl()).toBeNull();
    expect((await serveCurrentPortrait(request("current.png"))).status).toBe(404);
    expect(mocks.download).not.toHaveBeenCalled();
  });
  it("rejects a portrait replaced during download", async () => {
    mocks.read.mockResolvedValueOnce(selected).mockResolvedValueOnce({ data: { portrait_url: "new.png", updated_at: "later" }, error: null });
    expect((await serveCurrentPortrait(request("current.png"))).status).toBe(404);
  });
  it("fails closed if the current setting cannot be read", async () => {
    mocks.read.mockResolvedValue({ data: null, error: new Error("unavailable") });
    expect((await serveCurrentPortrait(request("current.png"))).status).toBe(503);
    expect(mocks.download).not.toHaveBeenCalled();
  });
});