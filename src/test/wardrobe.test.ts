import { describe, expect, it } from "vitest";
import { pickItem, reconcileOutfit, type WardrobeItem } from "@/lib/wardrobe";

const item = (id: string, category: WardrobeItem["category"]): WardrobeItem => ({ id, category, name: id, style: "x", color: "#000000", finish: "matte", sort_order: 0 });

describe("wardrobe outfit", () => {
  it("wears one garment per category", () => {
    expect(pickItem({ jackets: "a" }, item("b", "jackets"))).toEqual({ jackets: "b" });
  });
  it("takes off the worn garment when picked again", () => {
    expect(pickItem({ jackets: "a", shoes: "s" }, item("a", "jackets"))).toEqual({ shoes: "s" });
  });
  it("removes garments deleted from the database", () => {
    expect(reconcileOutfit({ jackets: "gone", shoes: "s" }, [item("s", "shoes")], false)).toEqual({ shoes: "s" });
  });
  it("dresses empty categories with the first item on first load", () => {
    expect(reconcileOutfit({}, [item("w", "watches"), item("t", "shirts")], true)).toEqual({ watches: "w", shirts: "t" });
  });
});
