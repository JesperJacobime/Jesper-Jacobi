import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BrainWriter } from "@/components/BrainWriter";

const mocks = vi.hoisted(() => ({ generate: vi.fn(), insert: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.generate }));
vi.mock("@/lib/brain-writing.functions", () => ({ generateBrainDraft: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: (table: string) => ({
  insert: (row: unknown) => mocks.insert(table, row),
  select: () => ({ is: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }),
}) } }));
const draft = { title: "Own your music", excerpt: "Keep the relationship.", content: "Build a direct relationship with listeners." };
function open() {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><BrainWriter /></QueryClientProvider>);
  fireEvent.change(screen.getByLabelText("Writing brief"), { target: { value: "Write about independent music" } });
}
beforeEach(() => { mocks.generate.mockResolvedValue({ draft }); mocks.insert.mockResolvedValue({ error: null }); });
afterEach(() => { cleanup(); vi.resetAllMocks(); });
describe("standing approval for AI writing", () => {
  it("automatically queues a generated take without a review click", async () => {
    open(); fireEvent.click(screen.getByRole("button", { name: "Generate & queue take" }));
    await waitFor(() => expect(mocks.success).toHaveBeenCalledWith("Take automatically approved for the two-hour publisher"));
    expect(mocks.insert).toHaveBeenCalledWith("brain_pulse_queue", { content: draft.content, category: "MUSIC", target_path: "/music" });
    expect(mocks.insert).toHaveBeenCalledOnce();
  });
  it("automatically publishes a generated Journal essay with a real publication timestamp", async () => {
    open(); fireEvent.change(screen.getByLabelText("Format"), { target: { value: "journal" } });
    fireEvent.click(screen.getByRole("button", { name: "Generate & publish essay" }));
    await waitFor(() => expect(mocks.success).toHaveBeenCalledWith("Journal essay automatically published"));
    expect(mocks.insert).toHaveBeenCalledWith("posts", expect.objectContaining({ ...draft, category: "Music", published: true, published_at: expect.any(String) }));
    expect(Date.parse(mocks.insert.mock.calls[0]?.[1].published_at)).not.toBeNaN();
  });
  it("preserves failed saves and retries saving without another AI request", async () => {
    mocks.insert.mockResolvedValueOnce({ error: { message: "Save failed" } });
    open(); fireEvent.click(screen.getByRole("button", { name: "Generate & queue take" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Retry saving take" })).toBeEnabled());
    expect(mocks.success).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Retry saving take" }));
    await waitFor(() => expect(mocks.success).toHaveBeenCalledOnce());
    expect(mocks.generate).toHaveBeenCalledOnce();
    expect(mocks.insert).toHaveBeenCalledTimes(2);
  });
  it("does not save or report publication if generation fails", async () => {
    mocks.generate.mockResolvedValue({ error: "Couldn't generate" });
    open(); fireEvent.click(screen.getByRole("button", { name: "Generate & queue take" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Couldn't generate"));
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.success).not.toHaveBeenCalled();
  });
});