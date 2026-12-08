import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { InboxStatsPage, type InboxStatsSearch } from "@/features/inbox/InboxFeature";
import { SUBMISSION_KINDS } from "@/lib/api/types";
import { readChoice } from "@/lib/filters";

export const Route = createFileRoute("/_app/demandes/statistiques")({
  validateSearch: (search: Record<string, unknown>): InboxStatsSearch => {
    const kind = readChoice(search["kind"], SUBMISSION_KINDS);
    return kind ? { kind } : {};
  },
  component: function RouteComponent() {
    return (
      <RequirePermission permission="inbox.manage">
        <InboxStatsPage filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
