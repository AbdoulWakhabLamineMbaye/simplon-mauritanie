import { createFileRoute } from "@tanstack/react-router";

import { ActivationPage } from "@/features/auth/AuthPages";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/activation")({
  validateSearch: (search: Record<string, unknown>): { token?: string } =>
    typeof search["token"] === "string" ? { token: search["token"] } : {},
  head: () => ({ meta: [{ title: pageTitle("Activation du compte") }] }),
  component: function RouteComponent() {
    return <ActivationPage token={Route.useSearch().token} />;
  },
});
