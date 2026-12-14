import { z } from "zod";
export const BrainDraft = z.object({
  title: z.string().min(1).max(160), excerpt: z.string().max(500), content: z.string().min(10).max(20000),
});
export type BrainDraft = z.infer<typeof BrainDraft>;
export const BRAIN_TOPICS = ["MUSIC", "TECH", "VENTURES", "ABOUT", "JOURNAL"] as const;
export type BrainTopic = typeof BRAIN_TOPICS[number];
export function brainTarget(topic: BrainTopic) {
  return { MUSIC: "/music", TECH: "/hack", VENTURES: "/ventures", ABOUT: "/jesper-jacobi", JOURNAL: "/blog" }[topic];
}
export function brainPostCategory(topic: BrainTopic) {
  return { MUSIC: "Music", TECH: "Technology", VENTURES: "Business", ABOUT: "Personal", JOURNAL: "Creativity" }[topic];
}
