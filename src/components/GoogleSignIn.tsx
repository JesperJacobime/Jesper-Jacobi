import { useState } from "react";
import { toast } from "sonner";
import { lovable } from "@/integrations/lovable/index";
import { oauthReturnPath } from "@/lib/oauth-return-path";

export function GoogleSignIn({ returnTo, onSuccess }: { returnTo?: string; onSuccess?: () => void }) {
  const [busy, setBusy] = useState(false);
  async function signIn() {
    setBusy(true);
    const destination = oauthReturnPath(returnTo ?? window.location.pathname + window.location.search);
    const callback = new URL("/auth/callback", window.location.origin);
    callback.searchParams.set("next", destination);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: callback.href,
        extraParams: { prompt: "select_account" },
      });
      if (result.error) {
        toast.error("Google sign-in could not be completed. Please try again.");
        return;
      }
      if (result.redirected) return;
      onSuccess?.();
    } catch {
      toast.error("Google sign-in could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <button type="button" disabled={busy} onClick={signIn} className="w-full rounded-full hairline bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary disabled:opacity-50">
      {busy ? "Connecting to Google…" : "Continue with Google"}
    </button>
  );
}