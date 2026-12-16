import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { RouteError } from "@/components/layout/RouteError";
import { sessionQuery } from "@/lib/session";

// Espace connecté : sans session valide, retour à la connexion (puis à la page demandée).
export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ context, location }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery).catch(() => null);
    if (!session?.user) throw redirect({ to: "/connexion", search: { redirect: location.href } });
    return { user: session.user };
  },
  errorComponent: RouteError,
  component: function AppLayout() {
    return (
      <AppShell>
        <Outlet />
      </AppShell>
    );
  },
});
