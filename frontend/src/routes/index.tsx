import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "@/features/home/HomePage";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo, SITE_NAME } from "@/lib/seo";

export const Route = createFileRoute("/")({
  // Contenus chargés côté serveur : ils figurent dans le HTML lu par les moteurs de recherche. Une liste
  // indisponible n'empêche pas la page de s'afficher (voir settle).
  loader: async () => {
    const [
      page,
      trainings,
      testimonials,
      projects,
      articles,
      partners,
      albums,
      pressArticles,
      promotions,
    ] = await Promise.all([
      settleOrNull(publicApi.page("home")),
      settle(publicApi.trainings(), []),
      settle(publicApi.testimonials(), []),
      settle(publicApi.projects(), []),
      settle(publicApi.articles(), []),
      settle(publicApi.partners(), []),
      settle(publicApi.albums(), []),
      settle(publicApi.pressArticles(), []),
      settle(publicApi.promotions(), []),
    ]);
    return {
      page,
      trainings,
      testimonials,
      projects,
      articles,
      partners,
      albums,
      pressArticles,
      promotions,
    };
  },
  head: ({ loaderData }) => {
    const hero = loaderData?.page?.sections["hero"] as
      { title?: string; description?: string } | undefined;
    return {
      ...seo({
        title: `${SITE_NAME} — ${hero?.title || "Formations aux métiers du numérique"}`,
        description:
          hero?.description ||
          "Formations gratuites et inclusives aux métiers du numérique en Mauritanie.",
        path: "/",
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            name: SITE_NAME,
          }),
        },
      ],
    };
  },
  component: function RouteComponent() {
    return <HomePage data={Route.useLoaderData()} />;
  },
});
