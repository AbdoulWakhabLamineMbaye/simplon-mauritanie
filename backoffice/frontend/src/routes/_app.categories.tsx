import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { CategoriesPage, type CategoriesSearch } from "@/features/content/CategoriesPage";
import { readText } from "@/lib/filters";

export const Route = createFileRoute("/_app/categories")({
  validateSearch: (search: Record<string, unknown>): CategoriesSearch => {
    const text = readText(search["search"]);
    return text ? { search: text } : {};
  },
  component: function RouteComponent() {
    return (
      <RequirePermission permission="content.edit">
        <CategoriesPage filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
