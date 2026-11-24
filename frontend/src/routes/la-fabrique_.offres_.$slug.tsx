import { createFileRoute } from "@tanstack/react-router";

import { JobDetailPage } from "@/features/jobs/JobsPages";
import { publicApi } from "@/lib/api/public";
import { settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/la-fabrique_/offres_/$slug")({
  loader: ({ params }) => settleOrNull(publicApi.jobOffer(params.slug)),
  head: ({ loaderData: offer, params }) =>
    seo({
      title: offer?.title ?? "Offre d’emploi",
      description: offer?.summary || "Offre d’emploi de Simplon Mauritanie.",
      path: `/la-fabrique/offres/${params.slug}`,
      image: offer?.imageUrl,
      noindex: !offer,
    }),
  component: function RouteComponent() {
    return <JobDetailPage offer={Route.useLoaderData()} />;
  },
});
