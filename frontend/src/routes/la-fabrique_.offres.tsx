import { createFileRoute } from "@tanstack/react-router";

import { JobsPage } from "@/features/jobs/JobsPages";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/la-fabrique_/offres")({
  loader: async () => {
    const [page, offers] = await Promise.all([
      settleOrNull(publicApi.page("jobs")),
      settle(publicApi.jobOffers(), []),
    ]);
    return { page, offers };
  },
  head: () =>
    seo({
      title: "Offres d’emploi",
      description: "Les postes et stages ouverts à Simplon Mauritanie.",
      path: "/la-fabrique/offres",
    }),
  component: function JobsRoute() {
    const { page, offers } = Route.useLoaderData();
    return <JobsPage page={page} offers={offers} />;
  },
});
