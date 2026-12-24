const SITE_URL = "https://jesperjacobi.com";
const PERSON_ID = `${SITE_URL}/jesper-jacobi#person`;

/** Public page facts only: no invented ratings, releases, dates or search action. */
export function pageStructuredData(
  path: string,
  name: string,
  pageType: "WebPage" | "CollectionPage" | "ProfilePage" = "WebPage",
) {
  const url = `${SITE_URL}${path}`;
  const breadcrumbId = `${url}#breadcrumb`;
  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Jesper Jacobi",
    url: `${SITE_URL}/jesper-jacobi`,
  };
  return {
    type: "application/ld+json",
    children: JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        person,
        {
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: "Jesper Jacobi",
          url: `${SITE_URL}/`,
          publisher: { "@id": PERSON_ID },
          inLanguage: "en",
        },
        {
          "@type": pageType,
          "@id": `${url}#webpage`,
          url,
          name,
          inLanguage: "en",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": PERSON_ID },
          ...(pageType === "ProfilePage" ? { mainEntity: { "@id": PERSON_ID } } : {}),
          ...(path !== "/" ? { breadcrumb: { "@id": breadcrumbId } } : {}),
        },
        ...(path === "/" ? [] : [{
          "@type": "BreadcrumbList",
          "@id": breadcrumbId,
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name, item: url },
          ],
        }]),
      ],
    }),
  };
}