import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/.lovable/oauth/consent")({
  staticData: { sitemap: false },
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => ({
    authorization_id: typeof search["authorization_id"] === "string" ? search["authorization_id"] : "",
  }),
  head: () => ({
    meta: [
      { title: "Connect an assistant — Jesper Jacobi" },
      { name: "description", content: "Approve or deny an assistant's request to read Jesper Jacobi's published analyses." },
      { property: "og:title", content: "Connect an assistant — Jesper Jacobi" },
      { property: "og:description", content: "Review an assistant's access to Jesper Jacobi's published analyses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error("Missing authorization_id");
    const { data } = await supabase.auth.getSession();
    const next = location.pathname + location.searchStr;
    if (!data.session) throw redirect({ to: "/admin", search: { next } });
  },
  loader: async ({ location }) => {
    const authorizationId = new URLSearchParams(location.searchStr).get("authorization_id")!;
    const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
    if (error) throw error;
    const immediate = "redirect_url" in data ? data.redirect_url : undefined;
    if (immediate) throw redirect({ href: immediate });
    if (!("client" in data)) throw new Error("The authorization server returned no client details.");
    return data;
  },
  component: Consent,
  errorComponent: ({ error }) => (
    <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
      <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="font-display text-2xl font-bold">This connection could not be loaded</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error instanceof Error ? error.message : String(error)}</p>
      </div>
    </main>
  ),
});

function Consent() {
  const details = Route.useLoaderData();
  const { authorization_id } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clientName = "client" in details ? details.client?.name ?? "an assistant" : "an assistant";

  async function decide(approve: boolean) {
    setBusy(true);
    setError(null);
    const { data, error: decisionError } = approve
      ? await supabase.auth.oauth.approveAuthorization(authorization_id)
      : await supabase.auth.oauth.denyAuthorization(authorization_id);
    if (decisionError) {
      setBusy(false);
      setError(decisionError.message);
      return;
    }
    const target = data && "redirect_url" in data ? data.redirect_url : undefined;
    if (!target) {
      setBusy(false);
      setError("No redirect was returned by the authorization server.");
      return;
    }
    window.location.href = target;
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
      <section className="w-full max-w-lg rounded-3xl border border-primary/20 bg-card p-8 shadow-2xl md:p-10">
        <p className="text-xs font-semibold tracking-[0.25em] text-primary">JESPER JACOBI</p>
        <h1 className="mt-4 font-display text-3xl font-bold">Connect {clientName} to your account</h1>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          This lets {clientName} read published blog posts and Live Pulse analyses as you. It cannot edit posts, access private portraits or manage admin settings.
        </p>
        {error && <p role="alert" className="mt-5 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          <button disabled={busy} onClick={() => decide(true)} className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50">
            {busy ? "Working…" : "Approve"}
          </button>
          <button disabled={busy} onClick={() => decide(false)} className="rounded-full border border-border px-6 py-3 text-sm font-bold text-foreground transition hover:bg-accent disabled:opacity-50">
            Deny
          </button>
        </div>
      </section>
    </main>
  );
}
