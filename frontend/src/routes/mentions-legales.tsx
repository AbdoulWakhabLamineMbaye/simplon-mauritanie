import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/features/misc/OtherPages";
import { publicApi } from "@/lib/api/public";
import { sectionOf, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/mentions-legales")({
  loader: () => settleOrNull(publicApi.page("legal")),
  head: () =>
    seo({
      title: "Mentions légales",
      description: "Mentions légales du site de Simplon Mauritanie.",
      path: "/mentions-legales",
    }),
  component: function RouteComponent() {
    return (
      <LegalPage
        section={sectionOf(Route.useLoaderData(), "notice")}
        fallbackTitle="Mentions légales"
      />
    );
  },
});
