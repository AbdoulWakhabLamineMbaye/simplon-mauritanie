import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { InboxStatsPage } from "@/features/inbox/InboxFeature";

export const Route = createFileRoute("/_app/demandes/statistiques")({
  component: function RouteComponent() {
    return (
      <RequirePermission permission="inbox.manage">
        <InboxStatsPage />
      </RequirePermission>
    );
  },
});
