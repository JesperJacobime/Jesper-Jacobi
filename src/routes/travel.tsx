import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/CategoryPage";
import { HotelSearch } from "@/components/HotelSearch";
import { HotelConcierge } from "@/components/HotelConcierge";

export const Route = createFileRoute("/travel")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Travel — Jesper Jacobi" },
      { name: "description", content: "Travel stories and guides for the nomad producer, from Jesper Jacobi." },
      { property: "og:title", content: "Travel — Jesper Jacobi" },
      { property: "og:description", content: "Travel stories and guides for the nomad producer, from Jesper Jacobi." },
      { property: "og:url", content: "https://jesperjacobi.com/travel" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jesperjacobi.com/travel" }],
  }),
  component: () => (
    <>
      <CategoryPage
        kicker="TRAVEL"
        title="On The Road"
        text="Festivals, nomad studios and the cities that shape the sound."
        cats={["Travel"]}
      />
      <HotelConcierge />
      <HotelSearch />
    </>
  ),
});
