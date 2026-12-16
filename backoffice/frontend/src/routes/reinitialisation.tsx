import { createFileRoute } from "@tanstack/react-router";

import { RouteError } from "@/components/layout/RouteError";
import { ResetPasswordPage } from "@/features/auth/AuthPages";

export const Route = createFileRoute("/reinitialisation")({
  validateSearch: (search: Record<string, unknown>): { token?: string } =>
    typeof search["token"] === "string" ? { token: search["token"] } : {},
  errorComponent: RouteError,
  component: function RouteComponent() {
    return <ResetPasswordPage token={Route.useSearch().token} />;
  },
});
