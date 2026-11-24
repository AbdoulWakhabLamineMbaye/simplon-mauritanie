import { createFileRoute } from "@tanstack/react-router";

import { IntakesPage } from "@/features/intakes/IntakesPage";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/rentrees")({
  validateSearch: (search: Record<string, unknown>): { rentree?: string } =>
    typeof search["rentree"] === "string" ? { rentree: search["rentree"] } : {},
  loader: async () => {
    const [page, intakes, trainings, faqs] = await Promise.all([
      settleOrNull(publicApi.page("intakes")),
      settle(publicApi.intakes(), []),
      settle(publicApi.trainings(), []),
      settle(publicApi.faqs(), []),
    ]);
    return { page, intakes, trainings, faqs };
  },
  head: () =>
    seo({
      title: "Rentrées",
      description: "Candidatez aux prochaines rentrées de Simplon Mauritanie.",
      path: "/rentrees",
    }),
  component: function IntakesRoute() {
    const { rentree } = Route.useSearch();
    return <IntakesPage data={Route.useLoaderData()} preselected={rentree} />;
  },
});
