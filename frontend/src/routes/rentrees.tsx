import { createFileRoute, redirect } from "@tanstack/react-router";

import { IntakesPage } from "@/features/intakes/IntakesPage";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/rentrees")({
  validateSearch: (search: Record<string, unknown>): { rentree?: string } =>
    typeof search["rentree"] === "string" ? { rentree: search["rentree"] } : {},
  // Anciens liens « /rentrees?rentree=<id>#candidater » : la candidature a maintenant sa propre page.
  beforeLoad: ({ search }) => {
    if (search.rentree) throw redirect({ to: "/candidater", search: { rentree: search.rentree } });
  },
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
    return <IntakesPage data={Route.useLoaderData()} />;
  },
});
