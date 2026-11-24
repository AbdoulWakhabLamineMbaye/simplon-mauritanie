import { createFileRoute } from "@tanstack/react-router";

import { TrainingsPage } from "@/features/trainings/TrainingsPages";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/formations")({
  validateSearch: (search: Record<string, unknown>): { categorie?: string } =>
    typeof search["categorie"] === "string" ? { categorie: search["categorie"] } : {},
  loader: async () => {
    const [page, trainings, categories, faqs] = await Promise.all([
      settleOrNull(publicApi.page("trainings")),
      settle(publicApi.trainings(), []),
      settle(publicApi.trainingCategories(), []),
      settle(publicApi.faqs(), []),
    ]);
    return { page, trainings, categories, faqs };
  },
  head: () =>
    seo({
      title: "Formations",
      description: "Formations gratuites et certifiantes aux métiers du numérique.",
      path: "/formations",
    }),
  component: function TrainingsRoute() {
    const { categorie } = Route.useSearch();
    return <TrainingsPage data={Route.useLoaderData()} category={categorie} />;
  },
});
