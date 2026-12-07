import { createFileRoute } from "@tanstack/react-router";

import { SpontaneousApplicationPage } from "@/features/jobs/SpontaneousApplicationPage";
import { publicApi } from "@/lib/api/public";
import { settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/la-fabrique_/candidature-spontanee")({
  loader: () => settleOrNull(publicApi.page("fabrique")),
  head: () =>
    seo({
      title: "Candidature spontanée",
      description: "Rejoignez l’équipe de Simplon Mauritanie.",
      path: "/la-fabrique/candidature-spontanee",
    }),
  component: function RouteComponent() {
    return <SpontaneousApplicationPage page={Route.useLoaderData()} />;
  },
});
