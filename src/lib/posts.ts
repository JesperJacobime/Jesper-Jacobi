import { supabase } from "@/integrations/supabase/client";

export const POST_CATS = ["Music", "AI", "Technology", "Business", "Travel", "Creativity", "Personal", "Code", "Guide", "Deal"] as const;

export type Post = {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  cover_url: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PostSummary = Pick<Post, "id" | "slug" | "title" | "category" | "excerpt" | "cover_url" | "published_at">;

export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/æ/g, "ae").replace(/ø/g, "oe").replace(/å/g, "aa")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

const SITE_SUFFIX = " — Jesper Jacobi";
export const SEO_TITLE_MAX = 60;
export const SEO_DESCRIPTION_MIN = 70;
export const SEO_DESCRIPTION_MAX = 160;

/** What search engines show for an article; the editor preview and the article page share it. */
export function postSeo(p: Pick<Post, "title" | "category" | "excerpt">) {
  const title = `${p.title.trim()}${SITE_SUFFIX}`;
  const description = p.excerpt.trim() || `${p.title.trim()}: a ${p.category.toLowerCase()} post by Jesper Jacobi.`;
  return {
    title,
    description,
    titleOk: p.title.trim().length > 0 && title.length <= SEO_TITLE_MAX,
    descriptionOk: p.excerpt.trim().length >= SEO_DESCRIPTION_MIN && description.length <= SEO_DESCRIPTION_MAX,
  };
}

const CATEGORY_PAGES = {
  Music: { to: "/music", label: "Music" },
  AI: { to: "/hack", label: "Hack" },
  Technology: { to: "/hack", label: "Hack" },
  Code: { to: "/hack", label: "Hack" },
  Guide: { to: "/hack", label: "Hack" },
  Business: { to: "/ventures", label: "Ventures" },
  Travel: { to: "/travel", label: "Travel" },
  Deal: { to: "/travel", label: "Travel" },
  Creativity: { to: "/lab", label: "Lab" },
  Personal: { to: "/jesper-jacobi", label: "About" },
} as const satisfies Record<(typeof POST_CATS)[number], { to: string; label: string }>;

/** The site section an article's category sends readers and search engines on to. */
export function categoryPage(category: string) {
  return (CATEGORY_PAGES as Record<string, (typeof CATEGORY_PAGES)[keyof typeof CATEGORY_PAGES] | undefined>)[category] ?? { to: "/blog", label: "Playbook" } as const;
}

export function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// The table isn't in the generated types yet, so use an untyped handle.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export async function listPublishedPosts(): Promise<PostSummary[]> {
  const { data, error } = await db.from("posts")
    .select("id,slug,title,category,excerpt,cover_url,published_at")
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getPublishedPost(slug: string): Promise<Post | null> {
  const { data, error } = await db.from("posts").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  if (error) throw error;
  return data;
}

export async function listAllPosts(): Promise<Post[]> {
  const { data, error } = await db.from("posts").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export type PostInput = Pick<Post, "title" | "slug" | "category" | "excerpt" | "content" | "cover_url" | "published">;

export async function savePost(id: string | null, input: PostInput, prevPublishedAt: string | null) {
  const row = { ...input, published_at: input.published ? (prevPublishedAt ?? new Date().toISOString()) : null };
  const q = id ? db.from("posts").update(row).eq("id", id) : db.from("posts").insert(row);
  const { error } = await q;
  if (error) throw error;
}

export async function deletePost(id: string) {
  const { error } = await db.from("posts").delete().eq("id", id);
  if (error) throw error;
}

export async function isAdmin(userId: string) {
  const { data } = await db.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  return !!data;
}
