import { useState } from "react";
import { toast } from "sonner";
import { LogIn, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSessionUser } from "@/hooks/use-session";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GoogleSignIn } from "@/components/GoogleSignIn";

const field = "mt-1 w-full rounded-full hairline bg-background px-4 py-2.5 text-sm outline-hidden focus:border-primary";

/** Sign-in control for visitors: votes on Live Pulse and the hotel concierge need an account. */
export function VisitorSignIn({ reason }: { reason: string }) {
  const user = useSessionUser();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.href } });
    setBusy(false);
    if (res.error) return void toast.error(res.error.message);
    if (mode === "up" && !res.data.session) { toast.success("Check your email to confirm your account."); setOpen(false); return; }
    toast.success("You're signed in.");
    setOpen(false);
  }

  if (user === undefined) return null;
  if (user) return (
    <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
      <span className="truncate">{user.email}</span>
      <button type="button" onClick={() => void supabase.auth.signOut()} className="inline-flex shrink-0 items-center gap-1 hover:text-primary" aria-label="Sign out">
        <LogOut className="size-3.5" /> Sign out
      </button>
    </span>
  );
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-full hairline px-4 py-1.5 text-xs font-medium tracking-[0.15em] text-foreground transition-colors hover:border-primary hover:text-primary">
        <LogIn className="size-3.5" /> SIGN IN
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-editorial text-3xl font-normal">{mode === "in" ? "Sign in" : "Create account"}</DialogTitle>
            <DialogDescription>{reason}</DialogDescription>
          </DialogHeader>
          <GoogleSignIn onSuccess={() => setOpen(false)} />
          <p className="text-center text-xs text-muted-foreground">Or use email and password</p>
          <form onSubmit={submit} className="grid gap-3">
            <label className="text-xs text-muted-foreground">Email
              <input className={field} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="text-xs text-muted-foreground">Password
              <input className={field} type="password" required minLength={8} autoComplete={mode === "in" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <button disabled={busy} className="mt-2 rounded-full bg-primary py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50">
              {busy ? "…" : mode === "in" ? "Sign in" : "Create account"}
            </button>
            <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-xs text-muted-foreground underline underline-offset-4 hover:text-primary">
              {mode === "in" ? "New here? Create an account" : "Already have an account? Sign in"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
