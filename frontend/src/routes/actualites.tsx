import { createFileRoute } from "@tanstack/react-router";

import { NewsPage } from "@/features/news/NewsPages";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/actualites")({
  validateSearch: (search: Record<string, unknown>): { rubrique?: string } =>
    typeof search["rubrique"] === "string" ? { rubrique: search["rubrique"] } : {},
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
    return <NewsPage page={page} articles={articles} category={Route.useSearch().rubrique} />;
  },
});
