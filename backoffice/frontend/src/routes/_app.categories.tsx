import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { CategoriesPage } from "@/features/content/CategoriesPage";

export const Route = createFileRoute("/_app/categories")({
  component: function RouteComponent() {
    return (
      <RequirePermission permission="content.edit">
        <CategoriesPage />
      </RequirePermission>
    );
  },
});
