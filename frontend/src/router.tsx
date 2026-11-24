import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  return createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Les données d'une page sont préchargées au survol d'un lien : la navigation paraît instantanée.
    defaultPreload: "intent",
    // Données relues après 30 secondes ; les publications sont de toute façon signalées en direct.
    defaultStaleTime: 30_000,
    defaultPreloadStaleTime: 30_000,
  });
};
