import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { InboxPage, type InboxSearch } from "@/features/inbox/InboxFeature";
import type { SubmissionKind } from "@/lib/api/types";

const KINDS: SubmissionKind[] = [
  "contact",
  "training_application",
  "job_application",
  "spontaneous_application",
  "partnership_request",
];

export const Route = createFileRoute("/_app/demandes/")({
  validateSearch: (search: Record<string, unknown>): InboxSearch => ({
    ...(KINDS.includes(search["kind"] as SubmissionKind)
      ? { kind: search["kind"] as SubmissionKind }
      : {}),
    ...(typeof search["status"] === "string" ? { status: search["status"] } : {}),
    ...(typeof search["search"] === "string" ? { search: search["search"] } : {}),
    ...(search["unread"] === true || search["unread"] === "true" ? { unread: true } : {}),
    ...(search["trashed"] === true || search["trashed"] === "true" ? { trashed: true } : {}),
    ...(Number(search["page"]) > 1 ? { page: Number(search["page"]) } : {}),
  }),
  component: function RouteComponent() {
    return (
      <RequirePermission permission="inbox.manage">
        <InboxPage filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
