import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { NewsletterPage, type NewsletterSearch } from "@/features/admin/AdminFeatures";
import { readText } from "@/lib/filters";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/_app/audience/newsletter")({
  validateSearch: (search: Record<string, unknown>): NewsletterSearch => {
    const text = readText(search["search"]);
    return text ? { search: text } : {};
  },
  head: () => ({ meta: [{ title: pageTitle("Abonnés à la newsletter") }] }),
  component: function RouteComponent() {
    return (
      <RequirePermission permission="audience.manage">
        <NewsletterPage filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
