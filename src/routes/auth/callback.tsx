import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSessionUser } from "@/hooks/use-session";
import { oauthReturnPath } from "@/lib/oauth-return-path";

export const Route = createFileRoute("/auth/callback")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({ next: oauthReturnPath(search["next"]) }),
  head: () => ({ meta: [
    { title: "Sign in — Jesper Jacobi" },
    { name: "description", content: "Complete your Google sign-in to Jesper Jacobi." },
    { property: "og:title", content: "Sign in — Jesper Jacobi" },
    { property: "og:description", content: "Complete your Google sign-in to Jesper Jacobi." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: GoogleCallback,
});

function GoogleCallback() {
  const user = useSessionUser();
  const { next } = Route.useSearch();
  useEffect(() => {
    if (user) window.location.replace(next.startsWith("/auth/callback") ? "/" : next);
  }, [user, next]);
  return <main className="grid min-h-screen place-items-center bg-background px-6 text-center text-foreground">
    <div>
      <h1 className="font-editorial text-3xl">{user === null ? "Sign-in not completed" : "Completing sign-in…"}</h1>
      {user === null && <p className="mt-4 text-muted-foreground">Please try Google sign-in again. <Link to="/admin" search={{ next: "" }} className="underline">Return to sign in</Link></p>}
    </div>
  </main>;
}