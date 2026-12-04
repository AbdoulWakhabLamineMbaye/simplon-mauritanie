import { createFileRoute } from "@tanstack/react-router";

import { ApplyPage } from "@/features/apply/ApplyPage";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/candidater")({
  // `rentree` : identifiant d'une rentrée ouverte ; `formation` : slug d'une formation (fiche « Je candidate »).
  validateSearch: (search: Record<string, unknown>): { rentree?: string; formation?: string } => ({
    ...(typeof search["rentree"] === "string" ? { rentree: search["rentree"] } : {}),
    ...(typeof search["formation"] === "string" ? { formation: search["formation"] } : {}),
  }),
  loader: async () => {
    const [page, intakes, trainings] = await Promise.all([
      settleOrNull(publicApi.page("intakes")),
      settle(publicApi.intakes(), []),
      settle(publicApi.trainings(), []),
    ]);
    return { page, intakes, trainings };
  },
  head: () =>
    seo({
      title: "Candidater",
      description: "Candidatez à une formation gratuite et certifiante de Simplon Mauritanie.",
      path: "/candidater",
    }),
  component: function ApplyRoute() {
    const { rentree, formation } = Route.useSearch();
    return <ApplyPage data={Route.useLoaderData()} rentree={rentree} formation={formation} />;
  },
});
