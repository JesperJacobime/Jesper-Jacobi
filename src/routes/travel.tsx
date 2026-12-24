import { pageStructuredData } from "@/lib/page-seo";
import { createFileRoute } from "@tanstack/react-router";
import { CategoryPage } from "@/components/CategoryPage";
import { HotelSearch } from "@/components/HotelSearch";
import { HotelConcierge } from "@/components/HotelConcierge";

export const Route = createFileRoute("/travel")({
  staticData: { sitemap: true },
  head: () => ({
    scripts: [pageStructuredData("/travel", "Travel", "CollectionPage")],
    meta: [
      { title: "Travel Stories & Hotel Finder for Music Nomads — Jesper Jacobi" },
      { name: "description", content: "Festival trips, nomad studio cities and travel guides from Jesper Jacobi, with a hotel search and AI concierge for your next trip." },
      { property: "og:title", content: "Travel Stories & Hotel Finder for Music Nomads — Jesper Jacobi" },
      { property: "og:description", content: "Festival trips, nomad studio cities and travel guides from Jesper Jacobi, with a hotel search and AI concierge for your next trip." },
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
