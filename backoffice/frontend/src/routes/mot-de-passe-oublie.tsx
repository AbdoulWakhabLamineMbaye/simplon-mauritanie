import { createFileRoute } from "@tanstack/react-router";

import { RouteError } from "@/components/layout/RouteError";
import { ForgotPasswordPage } from "@/features/auth/AuthPages";

export const Route = createFileRoute("/mot-de-passe-oublie")({
  errorComponent: RouteError,
  component: function RouteComponent() {
    return <ForgotPasswordPage />;
  },
});
