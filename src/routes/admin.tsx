import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/jesper-jacobi-logo.webp.asset.json";
import { AutoEngineAdmin } from "@/components/AutoEngineAdmin";
import { VitrineAdmin } from "@/components/VitrineAdmin";
import { AvatarStudio } from "@/components/AvatarStudio";
import { BrainAdmin } from "@/components/BrainAdmin";
import { ContentQueueAdmin } from "@/components/ContentQueueAdmin";
import { POST_CATS, SEO_DESCRIPTION_MAX, SEO_DESCRIPTION_MIN, SEO_TITLE_MAX, categoryPage, deletePost, formatDate, isAdmin, listAllPosts, postSeo, savePost, slugify, type Post } from "@/lib/posts";
import { oauthReturnPath } from "@/lib/oauth-return-path";
import { GoogleSignIn } from "@/components/GoogleSignIn";

export const Route = createFileRoute("/admin")({
  staticData: { sitemap: false },
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => ({
    next: typeof search["next"] === "string" ? search["next"] : "",
  }),
  head: () => ({
    meta: [
      { title: "Admin — Jesper Jacobi" },
      { name: "description", content: "Private admin panel." },
      { property: "og:title", content: "Admin — Jesper Jacobi" },
      { property: "og:description", content: "Private admin panel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

const input = "w-full rounded-md border border-neon-cyan/25 bg-night px-3 py-2 text-sm text-night-foreground outline-none focus:border-neon-cyan";

function AdminPage() {
  const { next } = Route.useSearch();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((e, s) => {
      if (e === "SIGNED_IN" || e === "SIGNED_OUT" || e === "USER_UPDATED") setUser(s?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user && next) window.location.assign(oauthReturnPath(next));
  }, [user, next]);

  return (
    <div className="min-h-screen bg-night text-night-foreground">
      {user === undefined ? <p className="p-10 opacity-60">Loading…</p> : user ? <Dashboard user={user} /> : <Login />}
    </div>
  );
}

function Login() {
  const { next } = Route.useSearch();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const returnPath = next ? oauthReturnPath(next) : "/admin";
    const emailRedirectTo = new URL(returnPath, window.location.origin).href;
    const res = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo } });
    setBusy(false);
    if (res.error) return void toast.error(res.error.message);
    if (mode === "up" && !res.data.session) toast.success("Check your email to confirm your account.");
  }
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-neon-cyan/30 bg-card p-8 text-card-foreground shadow-[0_0_60px_-20px_var(--color-neon-cyan)]">
        <img src={logo.url} alt="Jesper Jacobi logo" className="mx-auto h-16 w-16 rounded" />
        <h1 className="mt-4 text-center font-display text-xl font-black tracking-[0.2em]">ADMIN</h1>
        <div className="mt-6"><GoogleSignIn returnTo={next ? `/admin?next=${encodeURIComponent(oauthReturnPath(next))}` : "/admin"} /></div>
        <p className="mt-4 text-center text-xs opacity-60">Or use email and password</p>
        <div className="mt-6 grid grid-cols-2 rounded-full border border-neon-cyan/25 p-1 text-xs font-bold">
          {(["in", "up"] as const).map((m) => (
            <button type="button" key={m} onClick={() => setMode(m)} className={`rounded-full py-2 ${mode === m ? "bg-neon-cyan text-night" : "opacity-60"}`}>
              {m === "in" ? "LOG IN" : "SIGN UP"}
            </button>
          ))}
        </div>
        <label className="mt-6 block text-xs opacity-70">Email</label>
        <input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="mt-4 block text-xs opacity-70">Password</label>
        <input className={input} type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        <button disabled={busy} className="mt-6 w-full rounded-full bg-neon-cyan py-2.5 text-sm font-bold text-night hover:bg-neon-pink hover:text-night-foreground disabled:opacity-50">
          {busy ? "…" : mode === "in" ? "Log in" : "Create account"}
        </button>
      </form>
    </div>
  );
}

const EMPTY = { title: "", slug: "", category: "Music", excerpt: "", content: "", cover_url: "", published: false };

function Dashboard({ user }: { user: User }) {
  const qc = useQueryClient();
  const admin = useQuery({ queryKey: ["is-admin", user.id], queryFn: () => isAdmin(user.id) });
  const posts = useQuery({ queryKey: ["admin-posts"], queryFn: listAllPosts, enabled: admin.data === true });
  const [editing, setEditing] = useState<Post | "new" | null>(null);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
  }

  if (admin.isLoading) return <p className="p-10 opacity-60">Checking access…</p>;
  if (!admin.data) return (
    <div className="grid min-h-screen place-items-center p-6 text-center">
      <div><p className="text-lg font-bold">No admin access for {user.email}.</p>
      <button onClick={signOut} className="mt-4 text-sm text-neon-cyan underline">Log out</button></div>
    </div>
  );

  const list = posts.data ?? [];
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={logo.url} alt="Jesper Jacobi logo" className="h-10 w-10 rounded" />
          <div>
            <p className="font-display text-xs font-extrabold tracking-[0.3em] text-neon-cyan">JESPER JACOBI OS</p>
            <h1 className="font-display text-2xl font-black">Blog control</h1>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <Link to="/connect" className="opacity-70 hover:opacity-100">Connect an assistant</Link>
          <a href="/blog" target="_blank" rel="noreferrer" className="opacity-70 hover:opacity-100">View blog ↗</a>
          <button onClick={signOut} className="rounded-full border border-neon-cyan/30 px-4 py-2 hover:border-neon-cyan">Log out</button>
          <button onClick={() => setEditing("new")} className="rounded-full bg-neon-cyan px-4 py-2 font-bold text-night hover:bg-neon-pink hover:text-night-foreground">+ New post</button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        {[["Posts", list.length], ["Published", list.filter((p) => p.published).length], ["Drafts", list.filter((p) => !p.published).length]].map(([l, n]) => (
          <div key={l} className="rounded-xl border border-neon-cyan/20 bg-card p-5 text-card-foreground">
            <p className="text-xs tracking-widest opacity-60">{String(l).toUpperCase()}</p>
            <p className="mt-1 font-display text-3xl font-black text-neon-cyan">{n}</p>
          </div>
        ))}
      </div>

      <VitrineAdmin />

      <AvatarStudio />

      <BrainAdmin />
      <ContentQueueAdmin />

      <AutoEngineAdmin />

      {editing && <Editor post={editing === "new" ? null : editing} onDone={() => { setEditing(null); qc.invalidateQueries({ queryKey: ["admin-posts"] }); qc.invalidateQueries({ queryKey: ["posts"] }); }} />}

      <div className="mt-8 overflow-hidden rounded-xl border border-neon-cyan/20">
        {list.length === 0 && <p className="p-6 text-sm opacity-60">No posts yet. Hit “New post” to write your first.</p>}
        {list.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-neon-cyan/10 bg-card px-5 py-4 text-card-foreground last:border-0">
            <div>
              <p className="font-bold">{p.title}</p>
              <p className="text-xs opacity-60">{p.category} · {p.published ? `Published ${formatDate(p.published_at)}` : "Draft"} · /blog/{p.slug}</p>
            </div>
            <div className="flex gap-2 text-xs">
              <span className={`rounded-full px-2.5 py-1 font-bold ${p.published ? "bg-neon-cyan text-night" : "border border-neon-amber text-neon-amber"}`}>{p.published ? "LIVE" : "DRAFT"}</span>
              <button onClick={() => setEditing(p)} className="rounded-full border border-neon-cyan/30 px-3 py-1 hover:border-neon-cyan">Edit</button>
              <button onClick={async () => { if (!confirm(`Delete “${p.title}”?`)) return; try { await deletePost(p.id); toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin-posts"] }); } catch (e) { toast.error((e as Error).message); } }} className="rounded-full border border-neon-pink/40 px-3 py-1 text-neon-pink hover:border-neon-pink">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Editor({ post, onDone }: { post: Post | null; onDone: () => void }) {
  const [f, setF] = useState(post ? { ...post, cover_url: post.cover_url ?? "" } : EMPTY);
  const [slugTouched, setSlugTouched] = useState(!!post);
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string | boolean) => setF((s) => ({ ...s, [k]: v, ...(k === "title" && !slugTouched ? { slug: slugify(String(v)) } : {}) }));

  async function save(publish: boolean) {
    if (!f.title.trim() || !f.slug.trim()) return void toast.error("Title and URL are required");
    setBusy(true);
    try {
      await savePost(post?.id ?? null, { title: f.title.trim(), slug: slugify(f.slug), category: f.category, excerpt: f.excerpt, content: f.content, cover_url: f.cover_url.trim() || null, published: publish }, post?.published_at ?? null);
      toast.success(publish ? "Published!" : "Draft saved");
      onDone();
    } catch (e) {
      toast.error((e as Error).message.includes("duplicate") ? "That URL is already used" : (e as Error).message);
    } finally { setBusy(false); }
  }

  const seo = postSeo(f);
  const section = categoryPage(f.category);

  return (
    <div className="mt-8 rounded-xl border border-neon-cyan/40 bg-card p-6 text-card-foreground">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-black">{post ? "Edit post" : "New post"}</h2>
        <button onClick={onDone} className="text-xs opacity-60 hover:opacity-100">Cancel</button>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2"><label className="text-xs opacity-70">Title</label><input className={input} value={f.title} onChange={(e) => set("title", e.target.value)} /></div>
        <div><label className="text-xs opacity-70">URL (jesperjacobi.com/blog/…)</label><input className={input} value={f.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} /></div>
        <div><label className="text-xs opacity-70">Category</label>
          <select className={input} value={f.category} onChange={(e) => set("category", e.target.value)}>{POST_CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="md:col-span-2"><label className="text-xs opacity-70">Cover image URL</label><input className={input} placeholder="https://…" value={f.cover_url} onChange={(e) => set("cover_url", e.target.value)} /></div>
        <div className="md:col-span-2"><label className="text-xs opacity-70">Short summary</label><textarea className={input} rows={2} value={f.excerpt} onChange={(e) => set("excerpt", e.target.value)} /></div>
        <div className="md:col-span-2"><label className="text-xs opacity-70">Post text (blank line = new paragraph)</label><textarea className={`${input} font-mono`} rows={12} value={f.content} onChange={(e) => set("content", e.target.value)} /></div>
      </div>
      <section aria-label="Search preview" className="mt-5 rounded-lg border border-border bg-background p-4">
        <p className="text-xs tracking-widest opacity-60">SEARCH PREVIEW</p>
        <p className="mt-3 truncate text-xs opacity-60">jesperjacobi.com/blog/{slugify(f.slug) || "…"}</p>
        <p className="truncate text-lg text-foreground">{f.title.trim() ? seo.title : "Your title appears here"}</p>
        <p className="line-clamp-2 text-sm opacity-70">{seo.description}</p>
        <ul className="mt-4 space-y-1 text-xs">
          <li data-testid="seo-title-check" className={seo.titleOk ? "opacity-70" : "font-bold text-foreground"}>
            {seo.titleOk ? "✓" : "!"} Search title: {seo.title.length}/{SEO_TITLE_MAX} characters{seo.titleOk ? "" : f.title.trim() ? " — shorten the title so Google shows all of it" : " — add a title"}
          </li>
          <li data-testid="seo-description-check" className={seo.descriptionOk ? "opacity-70" : "font-bold text-foreground"}>
            {seo.descriptionOk ? "✓" : "!"} Search description: {f.excerpt.trim().length}/{SEO_DESCRIPTION_MAX} characters{seo.descriptionOk ? "" : ` — write a short summary of ${SEO_DESCRIPTION_MIN}–${SEO_DESCRIPTION_MAX} characters`}
          </li>
          <li className="opacity-70">✓ The article links readers on to {section.label} and joins the sitemap when published</li>
        </ul>
      </section>
      <div className="mt-5 flex justify-end gap-3">
        <button disabled={busy} onClick={() => save(false)} className="rounded-full border border-neon-amber px-5 py-2 text-sm font-bold text-neon-amber disabled:opacity-50">Save draft</button>
        <button disabled={busy} onClick={() => save(true)} className="rounded-full bg-neon-cyan px-5 py-2 text-sm font-bold text-night hover:bg-neon-pink hover:text-night-foreground disabled:opacity-50">Publish</button>
      </div>
    </div>
  );
}
