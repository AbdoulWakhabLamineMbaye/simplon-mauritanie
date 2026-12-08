import { createFileRoute } from "@tanstack/react-router";

import { parseEngagement } from "@/features/partnerships/engagement";
import { PartnershipRequestPage } from "@/features/partnerships/PartnershipRequestPage";
import { publicApi } from "@/lib/api/public";
import { settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/partenariats_/demande")({
  // `?engagement=funding` : engagement présélectionné (cartes « Faire une demande » de la page Partenariats).
  validateSearch: (search: Record<string, unknown>): { engagement?: string } => {
    const engagement = parseEngagement(search["engagement"]);
    return engagement ? { engagement } : {};
  },
  loader: () => settleOrNull(publicApi.page("partnerships")),
  head: () =>
    seo({
      title: "Demande de partenariat",
      description: "Recrutement, pédagogie, financement ou fabrique : engagez-vous avec nous.",
      path: "/partenariats/demande",
    }),
  component: function RouteComponent() {
    const { engagement } = Route.useSearch();
    return (
      <PartnershipRequestPage
        page={Route.useLoaderData()}
        engagement={parseEngagement(engagement)}
      />
    );
  },
});
