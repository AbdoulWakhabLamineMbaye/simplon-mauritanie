import { createFileRoute } from "@tanstack/react-router";

import { ResetPasswordPage } from "@/features/auth/AuthPages";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/reinitialisation")({
  validateSearch: (search: Record<string, unknown>): { token?: string } =>
    typeof search["token"] === "string" ? { token: search["token"] } : {},
  head: () => ({ meta: [{ title: pageTitle("Nouveau mot de passe") }] }),
  component: function RouteComponent() {
    return <ResetPasswordPage token={Route.useSearch().token} />;
  },
});
