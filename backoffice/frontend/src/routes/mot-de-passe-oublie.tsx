import { createFileRoute } from "@tanstack/react-router";

import { ForgotPasswordPage } from "@/features/auth/AuthPages";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/mot-de-passe-oublie")({
  head: () => ({ meta: [{ title: pageTitle("Mot de passe oublié") }] }),
  component: function RouteComponent() {
    return <ForgotPasswordPage />;
  },
});
