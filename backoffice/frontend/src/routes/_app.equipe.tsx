import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { TeamPage, type TeamSearch } from "@/features/admin/AdminFeatures";
import { readText } from "@/lib/filters";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/_app/equipe")({
  validateSearch: (search: Record<string, unknown>): TeamSearch => {
    const text = readText(search["search"]);
    return text ? { search: text } : {};
  },
  head: () => ({ meta: [{ title: pageTitle("Équipe") }] }),
  component: function RouteComponent() {
    return (
      <RequirePermission permission="users.manage">
        <TeamPage filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
