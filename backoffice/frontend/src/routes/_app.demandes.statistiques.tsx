import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { InboxStatsPage, type InboxStatsSearch } from "@/features/inbox/InboxFeature";
import { SUBMISSION_KINDS } from "@/lib/api/types";
import { readChoice } from "@/lib/filters";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/_app/demandes/statistiques")({
  validateSearch: (search: Record<string, unknown>): InboxStatsSearch => {
    const kind = readChoice(search["kind"], SUBMISSION_KINDS);
    return kind ? { kind } : {};
  },
  head: () => ({ meta: [{ title: pageTitle("Statistiques des demandes") }] }),
  component: function RouteComponent() {
    return (
      <RequirePermission permission="inbox.manage">
        <InboxStatsPage filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
