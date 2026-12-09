import { createFileRoute } from "@tanstack/react-router";

import { NewsPage, type NewsSearch } from "@/features/news/NewsPages";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/actualites")({
  // `?rubrique=` : catégorie choisie ; `?page=` : page de la liste (la première reste absente de l'adresse).
  validateSearch: (search: Record<string, unknown>): NewsSearch => {
    const rubrique = typeof search["rubrique"] === "string" ? search["rubrique"].trim() : "";
    const page = Number(search["page"]);
    return {
      ...(rubrique ? { rubrique } : {}),
      ...(Number.isInteger(page) && page > 1 ? { page } : {}),
    };
  },
  loader: async () => {
    const [page, articles] = await Promise.all([
      settleOrNull(publicApi.page("news")),
      settle(publicApi.articles(), []),
    ]);
    return { page, articles };
  },
  head: () =>
    seo({
      title: "Actualités",
      description: "Événements, cérémonies et annonces de Simplon Mauritanie.",
      path: "/actualites",
    }),
  component: function NewsRoute() {
    const { page, articles } = Route.useLoaderData();
    return <NewsPage page={page} articles={articles} search={Route.useSearch()} />;
  },
});
