import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { RouteError } from "@/components/layout/RouteError";
import { SubmissionDetail } from "@/features/inbox/InboxFeature";

export const Route = createFileRoute("/_app/demandes/$id")({
  errorComponent: RouteError,
  component: function RouteComponent() {
    const { id } = Route.useParams();
    return (
      <RequirePermission permission="inbox.manage">
        <SubmissionDetail key={id} id={id} />
      </RequirePermission>
    );
  },
});
