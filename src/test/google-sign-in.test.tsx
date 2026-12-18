import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GoogleSignIn } from "@/components/GoogleSignIn";

const mocks = vi.hoisted(() => ({ signIn: vi.fn(), error: vi.fn() }));
vi.mock("@/integrations/lovable/index", () => ({ lovable: { auth: { signInWithOAuth: mocks.signIn } } }));
vi.mock("sonner", () => ({ toast: { error: mocks.error } }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("Google sign-in", () => {
  it("uses a public callback and closes the dialog only once a session is set", async () => {
    mocks.signIn.mockResolvedValue({ redirected: false });
    const done = vi.fn();
    render(<GoogleSignIn returnTo="/admin" onSuccess={done} />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    await waitFor(() => expect(done).toHaveBeenCalledOnce());
    const options = mocks.signIn.mock.calls[0]?.[1];
    const callback = new URL(options.redirect_uri);
    expect(callback.origin).toBe(window.location.origin);
    expect(callback.pathname).toBe("/auth/callback");
    expect(callback.searchParams.get("next")).toBe("/admin");
    expect(mocks.signIn.mock.calls[0]?.[0]).toBe("google");
  });
  it("does not report success when the browser is redirecting", async () => {
    mocks.signIn.mockResolvedValue({ redirected: true });
    const done = vi.fn();
    render(<GoogleSignIn onSuccess={done} />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Continue with Google" })).toBeEnabled());
    expect(done).not.toHaveBeenCalled();
  });
  it("shows a retry message without treating a failed login as success", async () => {
    mocks.signIn.mockResolvedValue({ error: new Error("Cancelled") });
    const done = vi.fn();
    render(<GoogleSignIn onSuccess={done} />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalledOnce());
    expect(done).not.toHaveBeenCalled();
  });
  it("cannot return a visitor to an external address", async () => {
    mocks.signIn.mockResolvedValue({ redirected: true });
    render(<GoogleSignIn returnTo="//outside.invalid" />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    await waitFor(() => expect(mocks.signIn).toHaveBeenCalledOnce());
    expect(new URL(mocks.signIn.mock.calls[0]?.[1].redirect_uri).searchParams.get("next")).toBe("/");
  });
});