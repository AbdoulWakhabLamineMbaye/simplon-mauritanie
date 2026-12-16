import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { RouteError } from "@/components/layout/RouteError";
import { InboxPage, type InboxSearch } from "@/features/inbox/InboxFeature";
import { SUBMISSION_KINDS } from "@/lib/api/types";
import { readChoice, readFlag, readPage, readText } from "@/lib/filters";

export const Route = createFileRoute("/_app/demandes/")({
  validateSearch: (search: Record<string, unknown>): InboxSearch => {
    const kind = readChoice(search["kind"], SUBMISSION_KINDS);
    const status = readText(search["status"]);
    const text = readText(search["search"]);
    const unread = readFlag(search["unread"]);
    const trashed = readFlag(search["trashed"]);
    const page = readPage(search["page"]);

    return {
      ...(kind ? { kind } : {}),
      ...(status ? { status } : {}),
      ...(text ? { search: text } : {}),
      ...(unread ? { unread } : {}),
      ...(trashed ? { trashed } : {}),
      ...(page ? { page } : {}),
    };
  },
  errorComponent: RouteError,
  component: function RouteComponent() {
    return (
      <RequirePermission permission="inbox.manage">
        <InboxPage filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
