export const WARDROBE_CATEGORIES = [
  { id: "jackets", label: "Jackets" },
  { id: "shirts", label: "Shirts" },
  { id: "trousers", label: "Trousers" },
  { id: "shoes", label: "Shoes" },
  { id: "watches", label: "Watches" },
] as const;
export type WardrobeCategory = (typeof WARDROBE_CATEGORIES)[number]["id"];
export type WardrobeItem = { id: string; category: WardrobeCategory; name: string; style: string; color: string; finish: string; sort_order: number };
export type Outfit = Partial<Record<WardrobeCategory, string>>;

/** One garment per category; picking the worn item again takes it off. */
export function pickItem(outfit: Outfit, item: Pick<WardrobeItem, "id" | "category">): Outfit {
  const next = { ...outfit };
  if (next[item.category] === item.id) delete next[item.category];
  else next[item.category] = item.id;
  return next;
}

/** Drops picks whose item was removed or deactivated, and fills empty categories with the first item. */
export function reconcileOutfit(outfit: Outfit, items: WardrobeItem[], fillEmpty: boolean): Outfit {
  const next: Outfit = {};
  for (const c of WARDROBE_CATEGORIES) {
    const picked = outfit[c.id];
    if (picked && items.some((i) => i.id === picked && i.category === c.id)) next[c.id] = picked;
    else if (fillEmpty) { const first = items.find((i) => i.category === c.id); if (first) next[c.id] = first.id; }
  }
  return next;
}
