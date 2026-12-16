import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { SubmissionDetail } from "@/features/inbox/InboxFeature";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/_app/demandes/$id")({
  head: () => ({ meta: [{ title: pageTitle("Détail d’une demande") }] }),
  component: function RouteComponent() {
    const { id } = Route.useParams();
    return (
      <RequirePermission permission="inbox.manage">
        <SubmissionDetail key={id} id={id} />
      </RequirePermission>
    );
  },
});
