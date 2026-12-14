import { createFileRoute, redirect } from "@tanstack/react-router";

import { LoginPage } from "@/features/auth/AuthPages";
import { safeInternalPath } from "@/lib/auth-redirect";
import { sessionQuery } from "@/lib/session";

export const Route = createFileRoute("/connexion")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { redirect?: string; expired?: boolean; error?: string } => ({
    ...(typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {}),
    ...(search["expired"] === true || search["expired"] === "true" ? { expired: true } : {}),
    ...(typeof search["error"] === "string" &&
    ["google", "google-account", "google-unavailable"].includes(search["error"])
      ? { error: search["error"] }
      : {}),
  }),
  // Déjà connecté : pas de double connexion, retour direct à la page demandée ou au tableau de bord.
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery).catch(() => null);
    if (session?.user) throw redirect({ to: safeInternalPath(search.redirect) });
  },
  component: function RouteComponent() {
    const { redirect, expired, error } = Route.useSearch();
    return <LoginPage redirect={redirect} expired={Boolean(expired)} googleError={error} />;
  },
});
