import { createFileRoute } from "@tanstack/react-router";

import { LoginPage } from "@/features/auth/AuthPages";

export const Route = createFileRoute("/connexion")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string; expired?: boolean } => ({
    ...(typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {}),
    ...(search["expired"] === true || search["expired"] === "true" ? { expired: true } : {}),
  }),
  component: function RouteComponent() {
    const { redirect, expired } = Route.useSearch();
    return <LoginPage redirect={redirect} expired={Boolean(expired)} />;
  },
});
