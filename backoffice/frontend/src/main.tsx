import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ConnectionBanner } from "@/components/layout/ConnectionBanner";
import { RouteError } from "@/components/layout/RouteError";
import { SESSION_EXPIRED_EVENT } from "@/lib/api/client";
import { clearSession } from "@/lib/session";
import { routeTree } from "./routeTree.gen";

import "./styles.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: 1 },
  },
});

const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: "intent",
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
  defaultErrorComponent: RouteError,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// Session expirée pendant le travail : retour à la connexion, en revenant ensuite à la même page.
window.addEventListener(SESSION_EXPIRED_EVENT, () => {
  clearSession(queryClient);
  const redirect = router.state.location.href;
  if (!redirect.startsWith("/connexion"))
    void router.navigate({ to: "/connexion", search: { redirect, expired: true } });
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ConnectionBanner />
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
