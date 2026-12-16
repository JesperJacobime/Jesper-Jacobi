import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { ContentStudioPreview } from "@/components/ContentStudioPreview";

// Unlinked internal preview: kept out of the menus, the sitemap and search results.
export const Route = createFileRoute("/content-studio")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Content Studio — Jesper Jacobi" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ContentStudio,
});

function ContentStudio() {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="pt-20"><ContentStudioPreview /></div>
    </div>
  );
}
