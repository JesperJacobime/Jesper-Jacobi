import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/CategoryPage";

export const Route = createFileRoute("/music")({
  head: () => ({
    meta: [
      { title: "Music — Jesper Jacobi" },
      { name: "description", content: "Releases, studio updates and production deep-dives from Jesper Jacobi." },
      { property: "og:title", content: "Music — Jesper Jacobi" },
      { property: "og:description", content: "Releases, studio updates and production deep-dives from Jesper Jacobi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <CategoryPage
      kicker="MUSIC"
      title="Releases & Studio"
      text="New tracks, gear and the stories behind the sound."
      cats={["Music"]}
    />
  ),
});
