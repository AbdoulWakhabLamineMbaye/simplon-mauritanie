import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { RouteError } from "@/components/layout/RouteError";
import { CookiesPage, type CookiesSearch } from "@/features/admin/AdminFeatures";
import { readText } from "@/lib/filters";

export const Route = createFileRoute("/_app/audience/cookies")({
  validateSearch: (search: Record<string, unknown>): CookiesSearch => {
    const text = readText(search["search"]);
    return text ? { search: text } : {};
  },
  errorComponent: RouteError,
  component: function RouteComponent() {
    return (
      <RequirePermission permission="audience.manage">
        <CookiesPage filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
