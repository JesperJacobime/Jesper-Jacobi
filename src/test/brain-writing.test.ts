import { describe, it, expect } from "vitest";
import { BrainDraft, BRAIN_TOPICS, brainTarget, brainPostCategory } from "@/lib/brain-writing";
describe("brain publishing rules", () => {
 it("routes generated takes to the corresponding section", () => {
  expect(BRAIN_TOPICS.map(brainTarget)).toEqual(["/music", "/hack", "/ventures", "/jesper-jacobi", "/blog"]);
 });
 it("uses the existing Journal categories for drafts", () => {
  expect(BRAIN_TOPICS.map(brainPostCategory)).toEqual(["Music", "Technology", "Business", "Personal", "Creativity"]);
 });
 it("rejects incomplete AI drafts instead of saving them", () => {
  expect(BrainDraft.safeParse({ title: "", excerpt: "", content: "" }).success).toBe(false);
  expect(BrainDraft.safeParse({ title: "Own your music", excerpt: "A practical take.", content: "Own the relationship with the listener." }).success).toBe(true);
 });
});
