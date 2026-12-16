import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Link, Outlet } from "@tanstack/react-router";

import { DocumentTitle } from "@/components/layout/DocumentTitle";
import { RouteError } from "@/components/layout/RouteError";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p className="font-heading text-7xl font-extrabold text-brand-accent">404</p>
      <p className="text-lg font-semibold">Cette page n’existe pas.</p>
      <Button asChild>
        <Link to="/">Retour au tableau de bord</Link>
      </Button>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: function Root() {
    return (
      <>
        <DocumentTitle />
        <Outlet />
        <Toaster richColors position="top-right" />
      </>
    );
  },
  notFoundComponent: NotFound,
  errorComponent: RouteError,
});
