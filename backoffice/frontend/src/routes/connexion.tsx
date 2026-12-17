import { createFileRoute, redirect } from "@tanstack/react-router";

import { LoginPage } from "@/features/auth/AuthPages";
import { safeInternalPath } from "@/lib/auth-redirect";
import { isGoogleError, type GoogleError } from "@/lib/google-errors";
import { sessionQuery } from "@/lib/session";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/connexion")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { redirect?: string; expired?: boolean; error?: GoogleError } => ({
    ...(typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {}),
    ...(search["expired"] === true || search["expired"] === "true" ? { expired: true } : {}),
    ...(isGoogleError(search["error"]) ? { error: search["error"] } : {}),
  }),
  // Déjà connecté : pas de double connexion, retour direct à la page demandée ou au tableau de bord.
  // Sinon, on remonte si Google est configuré pour n'afficher le bouton que dans ce cas.
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery).catch(() => null);
    if (session?.user) throw redirect({ to: safeInternalPath(search.redirect) });
    return { googleEnabled: session?.googleLoginEnabled ?? false };
  },
  head: () => ({ meta: [{ title: pageTitle("Connexion") }] }),
  component: function RouteComponent() {
    const { redirect, expired, error } = Route.useSearch();
    const { googleEnabled } = Route.useRouteContext();
    return (
      <LoginPage
        redirect={redirect}
        expired={Boolean(expired)}
        googleError={error}
        googleEnabled={googleEnabled}
      />
    );
  },
});
