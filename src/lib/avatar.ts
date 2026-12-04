import { z } from "zod";

export const avatarConfigSchema = z.object({
  light: z.enum(["PLATINUM SHOWROOM", "GALLERY WHITE", "STEALTH"]).default("PLATINUM SHOWROOM"),
  autoRotate: z.boolean().default(true),
  playing: z.boolean().default(true),
  animation: z.number().int().min(0).default(0),
  wardrobe: z.record(z.string(), z.boolean()).default({}),
  source: z.enum(["generated", "uploaded"]).default("generated"),
  scan: z.object({ faceLandmarksCount: z.number().int().min(0), bodyDetected: z.boolean() }).nullable().default(null),
  proportions: z.object({
    height: z.number().min(0.88).max(1.12).default(1),
    shoulders: z.number().min(0.88).max(1.22).default(1),
    torso: z.number().min(0.88).max(1.2).default(1),
    headScale: z.number().min(0.9).max(1.12).default(1),
    skinColor: z.string().regex(/^#[\da-f]{6}$/i).default("#dfb393"),
    hairColor: z.string().regex(/^#[\da-f]{6}$/i).default("#241d18"),
  }).default({ height: 1, shoulders: 1, torso: 1, headScale: 1, skinColor: "#dfb393", hairColor: "#241d18" }),
});
export type AvatarConfig = z.infer<typeof avatarConfigSchema>;
export function defaultAvatarConfig(): AvatarConfig { return avatarConfigSchema.parse({}); }

export const avatarGarments = ["jacket_black", "coat_long", "tshirt_black", "pants_black", "shoes_boots", "sunglasses_wayfarer"] as const;
export function toggleAvatarLayer(wardrobe: Record<string, boolean>, id: string, visible: boolean) {
  const next = { ...wardrobe, [id]: visible };
  if (visible && id === "jacket_black") next["coat_long"] = false;
  if (visible && id === "coat_long") next["jacket_black"] = false;
  return next;
}

export async function validateAvatarFile(file: File) {
  if (!/\.glb$/i.test(file.name)) throw new Error("Choose a self-contained .GLB model.");
  if (file.size > 50 * 1024 * 1024) throw new Error("The model must be smaller than 50 MB.");
  const bytes = await file.arrayBuffer();
  if (bytes.byteLength < 20) throw new Error("Invalid GLB file.");
  const header = new DataView(bytes);
  if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2 || header.getUint32(8, true) !== bytes.byteLength) {
    throw new Error("Invalid GLB 2.0 file.");
  }
  return bytes;
}