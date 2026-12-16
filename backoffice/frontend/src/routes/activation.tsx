import { createFileRoute } from "@tanstack/react-router";

import { RouteError } from "@/components/layout/RouteError";
import { ActivationPage } from "@/features/auth/AuthPages";

export const Route = createFileRoute("/activation")({
  validateSearch: (search: Record<string, unknown>): { token?: string } =>
    typeof search["token"] === "string" ? { token: search["token"] } : {},
  errorComponent: RouteError,
  component: function RouteComponent() {
    return <ActivationPage token={Route.useSearch().token} />;
  },
});
