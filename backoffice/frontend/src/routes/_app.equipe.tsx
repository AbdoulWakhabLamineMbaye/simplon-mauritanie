import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { TeamPage } from "@/features/admin/AdminFeatures";

export const Route = createFileRoute("/_app/equipe")({
  component: function RouteComponent() {
    return (
      <RequirePermission permission="users.manage">
        <TeamPage />
      </RequirePermission>
    );
  },
});
