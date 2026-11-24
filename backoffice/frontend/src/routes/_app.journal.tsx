import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { ActivityPage } from "@/features/admin/AdminFeatures";

export const Route = createFileRoute("/_app/journal")({
  component: function RouteComponent() {
    return (
      <RequirePermission permission="audit.read">
        <ActivityPage />
      </RequirePermission>
    );
  },
});
