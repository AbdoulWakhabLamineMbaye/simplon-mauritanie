import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/features/misc/OtherPages";
import { publicApi } from "@/lib/api/public";
import { sectionOf, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/politique-de-confidentialite")({
  loader: () => settleOrNull(publicApi.page("legal")),
  head: () =>
    seo({
      title: "Politique de confidentialité",
      description: "Données personnelles et cookies.",
      path: "/politique-de-confidentialite",
    }),
  component: function RouteComponent() {
    return (
      <LegalPage
        section={sectionOf(Route.useLoaderData(), "privacy")}
        fallbackTitle="Politique de confidentialité"
      />
    );
  },
});
