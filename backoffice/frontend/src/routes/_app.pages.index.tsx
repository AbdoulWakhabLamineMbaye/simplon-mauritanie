import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { PagesCatalog } from "@/features/pages/PagesFeature";

export const Route = createFileRoute("/_app/pages/")({
  component: function RouteComponent() {
    return (
      <RequirePermission permission="content.edit">
        <PagesCatalog />
      </RequirePermission>
    );
  },
});
