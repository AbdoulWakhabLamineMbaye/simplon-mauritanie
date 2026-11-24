import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { CookiesPage } from "@/features/admin/AdminFeatures";

export const Route = createFileRoute("/_app/audience/cookies")({
  component: function RouteComponent() {
    return (
      <RequirePermission permission="audience.manage">
        <CookiesPage />
      </RequirePermission>
    );
  },
});
