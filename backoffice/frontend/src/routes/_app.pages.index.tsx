import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { PagesCatalog } from "@/features/pages/PagesFeature";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/_app/pages/")({
  head: () => ({ meta: [{ title: pageTitle("Pages et sections") }] }),
  component: function RouteComponent() {
    return (
      <RequirePermission permission="content.edit">
        <PagesCatalog />
      </RequirePermission>
    );
  },
});
