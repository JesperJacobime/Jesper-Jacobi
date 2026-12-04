import { describe, expect, it } from "vitest";
import { avatarConfigSchema, defaultAvatarConfig, toggleAvatarLayer, validateAvatarFile } from "@/lib/avatar";

describe("Avatar studio rules", () => {
  it("turns off the long coat when the jacket is selected", () => {
    expect(toggleAvatarLayer({ coat_long: true }, "jacket_black", true)).toEqual({ coat_long: false, jacket_black: true });
  });
  it("turns off the jacket when the long coat is selected", () => {
    expect(toggleAvatarLayer({ jacket_black: true }, "coat_long", true)).toEqual({ coat_long: true, jacket_black: false });
  });
  it("keeps height between 0.88 and 1.12", () => {
    expect(avatarConfigSchema.safeParse({ proportions: { height: 0.87 } }).success).toBe(false);
    expect(avatarConfigSchema.safeParse({ proportions: { height: 1.13 } }).success).toBe(false);
    expect(avatarConfigSchema.parse({ proportions: { height: 1.12 } }).proportions.height).toBe(1.12);
  });
  it("keeps shoulders between 0.88 and 1.22", () => {
    expect(avatarConfigSchema.safeParse({ proportions: { shoulders: 0.87 } }).success).toBe(false);
    expect(avatarConfigSchema.safeParse({ proportions: { shoulders: 1.23 } }).success).toBe(false);
    expect(avatarConfigSchema.parse({ proportions: { shoulders: 1.22 } }).proportions.shoulders).toBe(1.22);
  });
  it("keeps torso between 0.88 and 1.2", () => {
    expect(avatarConfigSchema.safeParse({ proportions: { torso: 0.87 } }).success).toBe(false);
    expect(avatarConfigSchema.safeParse({ proportions: { torso: 1.21 } }).success).toBe(false);
    expect(avatarConfigSchema.parse({ proportions: { torso: 1.2 } }).proportions.torso).toBe(1.2);
  });
  it("keeps head scale between 0.9 and 1.12", () => {
    expect(avatarConfigSchema.safeParse({ proportions: { headScale: 0.89 } }).success).toBe(false);
    expect(avatarConfigSchema.safeParse({ proportions: { headScale: 1.13 } }).success).toBe(false);
    expect(avatarConfigSchema.parse({ proportions: { headScale: 0.9 } }).proportions.headScale).toBe(0.9);
  });
  it("persists wardrobe visibility and rejects warm gold", () => {
    expect(avatarConfigSchema.parse({ wardrobe: { jacket_black: false } }).wardrobe["jacket_black"]).toBe(false);
    expect(avatarConfigSchema.safeParse({ light: "WARM GOLD" }).success).toBe(false);
    expect(defaultAvatarConfig().light).toBe("PLATINUM SHOWROOM");
  });
  it("rejects text pretending to be a GLB", async () => {
    const file = new File(["not a model"], "jesper.glb");
    Object.defineProperty(file, "arrayBuffer", { value: async () => new TextEncoder().encode("not a model").buffer });
    await expect(validateAvatarFile(file)).rejects.toThrow("Invalid GLB");
  });
});