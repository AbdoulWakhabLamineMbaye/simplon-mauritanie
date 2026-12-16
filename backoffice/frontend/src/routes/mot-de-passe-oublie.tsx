import { createFileRoute } from "@tanstack/react-router";

import { ForgotPasswordPage } from "@/features/auth/AuthPages";

export const Route = createFileRoute("/mot-de-passe-oublie")({
  component: function RouteComponent() {
    return <ForgotPasswordPage />;
  },
});
