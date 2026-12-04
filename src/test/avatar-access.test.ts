import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { publishAvatar, requireAvatarAdmin } from "@/lib/avatar.server";
import { defaultAvatarConfig } from "@/lib/avatar";

const rpc = vi.fn();
const from = vi.fn();
const db = { rpc, from } as unknown as SupabaseClient<Database>;
beforeEach(() => vi.resetAllMocks());

describe("Avatar access", () => {
  it("refuses non-admin publishing before any project read or write", async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    await expect(publishAvatar(db, "fan", "project")).rejects.toThrow("Administrator access required");
    expect(from).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledWith("has_role", { _user_id: "fan", _role: "admin" });
  });
  it("fails closed if admin verification fails", async () => {
    rpc.mockResolvedValue({ data: true, error: new Error("unavailable") });
    await expect(requireAvatarAdmin(db, "user")).rejects.toThrow("Administrator access required");
  });
  it("publishes only the model and display config, never the private reference photo", async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    const update = vi.fn(() => ({ eq: vi.fn().mockResolvedValue({ error: null }) }));
    from.mockImplementation((table: string) => table === "avatar_projects" ? { select: () => ({ eq: () => ({ single: async () => ({ data: { model_path: "models/jesper.glb", photo_path: "photos/private.png", config: defaultAvatarConfig(), name: "Edition 01" }, error: null }) }) }) } : { update });
    expect(await publishAvatar(db, "admin", "project")).toEqual({ published: true });
    expect(update).toHaveBeenCalledExactlyOnceWith({ model_path: "models/jesper.glb", config: defaultAvatarConfig(), edition: "Edition 01" });
  });
});