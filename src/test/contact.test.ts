import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { validateContact } from "@/lib/contact";

const ok = { name: "Ana", email: "ana@example.com", topic: "music" as const, message: "Hi" };
describe("contact form rules", () => {
  it("accepts a complete message", () => expect(validateContact(ok)).toBeNull());
  it("rejects a bad email", () => expect(validateContact({ ...ok, email: "nope" })).not.toBeNull());
  it("rejects an empty message", () => expect(validateContact({ ...ok, message: "  " })).not.toBeNull());
  it("rejects an unknown topic", () => expect(validateContact({ ...ok, topic: "spam" as never })).not.toBeNull());
});
