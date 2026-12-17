import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, HeadContent, Link, Outlet } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { pageTitle } from "@/lib/page-title";

function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <title>{pageTitle("Page introuvable")}</title>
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
        <HeadContent />
        <Outlet />
        <Toaster richColors position="top-right" />
      </>
    );
  },
  notFoundComponent: NotFound,
});
