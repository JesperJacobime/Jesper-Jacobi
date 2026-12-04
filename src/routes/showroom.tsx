import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { supabase } from "@/integrations/supabase/client";
import { WARDROBE_CATEGORIES, pickItem, reconcileOutfit, type Outfit, type WardrobeCategory, type WardrobeItem } from "@/lib/wardrobe";

const ShowroomStage = lazy(() => import("@/components/ShowroomStage"));

const wardrobeQuery = queryOptions({
  queryKey: ["wardrobe-items"],
  queryFn: async () => {
    const { data, error } = await supabase.from("wardrobe_items").select("id,category,name,style,color,finish,sort_order").eq("active", true).order("sort_order");
    if (error) throw new Error("The wardrobe could not load.");
    return data as WardrobeItem[];
  },
});

const TITLE = "Showroom — Virtual Wardrobe by Jesper Jacobi";
const DESC = "Step into Jesper Jacobi's 3D showroom: switch jackets, shirts, trousers, shoes and watches live on the avatar.";

export const Route = createFileRoute("/showroom")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://jesperjacobi.com/showroom" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/showroom" }],
  }),
  component: Showroom,
});

function Showroom() {
  const qc = useQueryClient();
  const [mounted, setMounted] = useState(false);
  const [outfit, setOutfit] = useState<Outfit>({});
  const [dressed, setDressed] = useState(false);
  const [tab, setTab] = useState<WardrobeCategory>("jackets");
  useEffect(() => setMounted(true), []);
  const items = useQuery({ ...wardrobeQuery, enabled: mounted });

  useEffect(() => {
    if (!mounted) return;
    const channel = supabase
      .channel(`wardrobe-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "wardrobe_items" }, () => { void qc.invalidateQueries({ queryKey: wardrobeQuery.queryKey }); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [mounted, qc]);

  useEffect(() => {
    if (!items.data) return;
    setOutfit((o) => reconcileOutfit(o, items.data, !dressed));
    setDressed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.data]);

  const worn = useMemo(() => (items.data ?? []).filter((i) => outfit[i.category] === i.id), [items.data, outfit]);
  const inTab = (items.data ?? []).filter((i) => i.category === tab);
  const stageFallback = <div className="h-full w-full bg-card" />;

  return (
    <div className="min-h-screen">
      <Header />
      <section className="mx-auto max-w-6xl px-6 pt-20">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground">SHOWROOM / VIRTUAL WARDROBE</p>
        <h1 className="reveal mt-4 font-editorial text-5xl md:text-7xl">Dress the avatar.</h1>
        <p className="mt-6 max-w-xl text-muted-foreground">Pick a piece and it changes on the model instantly. Drag to turn the figure, scroll to zoom.</p>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-14 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="relative h-[560px] overflow-hidden rounded-2xl hairline bg-card md:h-[680px]">
          {mounted && <Suspense fallback={stageFallback}><ShowroomStage worn={worn} focus={tab === "watches" ? "watch" : "full"} /></Suspense>}
          <div className="pointer-events-none absolute bottom-4 left-4 text-[10px] tracking-[0.2em] text-muted-foreground">JESPER JACOBI · EDITION 01</div>
        </div>
        <aside className="rounded-2xl hairline bg-card p-5">
          <div role="tablist" aria-label="Wardrobe categories" className="flex flex-wrap gap-2">
            {WARDROBE_CATEGORIES.map((c) => (
              <button key={c.id} role="tab" aria-selected={tab === c.id} onClick={() => setTab(c.id)}
                className={`rounded-full border px-3 py-1.5 text-[11px] tracking-[0.15em] uppercase transition ${tab === c.id ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"}`}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="mt-5 space-y-2">
            {items.isPending && <p className="text-sm text-muted-foreground">Loading wardrobe…</p>}
            {items.isError && <p className="text-sm text-muted-foreground">The wardrobe could not load. Try again in a moment.</p>}
            {items.data && inTab.length === 0 && <p className="text-sm text-muted-foreground">No pieces in this category yet.</p>}
            {inTab.map((i) => {
              const on = outfit[i.category] === i.id;
              return (
                <button key={i.id} aria-pressed={on} onClick={() => setOutfit((o) => pickItem(o, i))}
                  className={`grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${on ? "border-foreground" : "border-border hover:border-muted-foreground"}`}>
                  <span className="h-6 w-6 shrink-0 rounded-full border border-border" style={{ background: i.color }} />
                  <span className="min-w-0"><span className="block truncate text-sm">{i.name}</span><span className="block text-[10px] tracking-[0.15em] text-muted-foreground uppercase">{i.style} · {i.finish}</span></span>
                  <span className="text-[10px] tracking-[0.15em] text-muted-foreground">{on ? "WEARING" : "WEAR"}</span>
                </button>
              );
            })}
          </div>
          {worn.length > 0 && <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">Wearing: {worn.map((w) => w.name).join(", ")}</p>}
        </aside>
      </section>
    </div>
  );
}
