import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { ActivityPage, type ActivitySearch } from "@/features/admin/AdminFeatures";
import { ACTIVITY_ACTIONS } from "@/lib/activity";
import { readChoice, readPage } from "@/lib/filters";
import { pageTitle } from "@/lib/page-title";

const ACTIONS = Object.keys(ACTIVITY_ACTIONS);

export const Route = createFileRoute("/_app/journal")({
  validateSearch: (search: Record<string, unknown>): ActivitySearch => {
    const action = readChoice(search["action"], ACTIONS);
    const page = readPage(search["page"]);

    return {
      ...(action ? { action } : {}),
      ...(page ? { page } : {}),
    };
  },
  head: () => ({ meta: [{ title: pageTitle("Journal d’activité") }] }),
  component: function RouteComponent() {
    return (
      <RequirePermission permission="audit.read">
        <ActivityPage filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
