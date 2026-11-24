import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { NewsletterPage } from "@/features/admin/AdminFeatures";

export const Route = createFileRoute("/_app/audience/newsletter")({
  component: function RouteComponent() {
    return (
      <RequirePermission permission="audience.manage">
        <NewsletterPage />
      </RequirePermission>
    );
  },
});
