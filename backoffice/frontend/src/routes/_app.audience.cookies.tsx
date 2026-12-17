import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { CookiesPage, type CookiesSearch } from "@/features/admin/AdminFeatures";
import { readText } from "@/lib/filters";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/_app/audience/cookies")({
  validateSearch: (search: Record<string, unknown>): CookiesSearch => {
    const text = readText(search["search"]);
    return text ? { search: text } : {};
  },
  head: () => ({ meta: [{ title: pageTitle("Consentements aux cookies") }] }),
  component: function RouteComponent() {
    return (
      <RequirePermission permission="audience.manage">
        <CookiesPage filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
