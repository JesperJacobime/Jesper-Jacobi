import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/CategoryPage";
import { HackConsole } from "@/components/HackConsole";

export const Route = createFileRoute("/hack")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Hack — Jesper Jacobi" },
      { name: "description", content: "Code tips, DAW shortcuts and studio hacks from Jesper Jacobi." },
      { property: "og:title", content: "Hack — Jesper Jacobi" },
      { property: "og:description", content: "Code tips, DAW shortcuts and studio hacks from Jesper Jacobi." },
      { property: "og:url", content: "https://jesperjacobi.com/hack" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/hack" }],
  }),
  component: () => (
    <>
      <CategoryPage
        kicker="HACK"
        title="Code & Studio Hacks"
        text="Shortcuts, scripts and tricks that make production and coding faster."
        cats={["Code", "Guide"]}
      />
      <HackConsole />
    </>
  ),
});
