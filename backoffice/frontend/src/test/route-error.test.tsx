import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RouteError } from "@/components/layout/RouteError";
import { ApiError } from "@/lib/api/client";

const routeModules = import.meta.glob<{ Route: { options: { errorComponent?: unknown } } }>(
  "../routes/*.tsx",
  { eager: true },
);

function Shell() {
  return (
    <div>
      <p>Coquille</p>
      <Outlet />
    </div>
  );
}

function renderScreen(options: {
  component: () => ReactNode;
  loader?: () => Promise<void> | void;
}) {
  const rootRoute = createRootRoute({
    component: function Root() {
      return <Outlet />;
    },
  });
  const shellRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: "_app",
    component: Shell,
  });
  const leafRoute = createRoute({
    getParentRoute: () => shellRoute,
    path: "/ecran",
    errorComponent: RouteError,
    component: options.component,
    ...(options.loader ? { loader: options.loader } : {}),
  });
  const routeTree = rootRoute.addChildren([shellRoute.addChildren([leafRoute])]);
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/ecran"] }),
  });
  return render(<RouterProvider router={router} />);
}

beforeEach(() => {
  // Le routeur journalise l'erreur capturée par la frontière : sans objet pour le test.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});

describe("écran d'erreur par route", () => {
  it("chaque route déclare l'écran d'erreur partagé", () => {
    const files = Object.keys(routeModules);
    expect(files).toHaveLength(20);
    const missing = Object.entries(routeModules)
      .filter(([, mod]) => mod.Route.options.errorComponent !== RouteError)
      .map(([file]) => file);
    expect(missing).toEqual([]);
  });

  it("une erreur d'affichage montre « Réessayer » sans démonter la coquille, puis l'écran se rétablit", async () => {
    // L'échec persiste tant que le test ne le retire pas : un rendu concurrent avorté
    // puis rejoué par React doit échouer à nouveau, pas réussir par accident.
    let shouldFail = true;
    function FlakyScreen() {
      if (shouldFail) throw new Error("détail technique interne");
      return <p>Écran affiché</p>;
    }
    renderScreen({ component: FlakyScreen });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Une erreur inattendue s’est produite. Réessayez.");
    expect(screen.queryByText(/détail technique/)).toBeNull();
    expect(screen.getByText("Coquille")).toBeInTheDocument();

    shouldFail = false;
    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));

    expect(await screen.findByText("Écran affiché")).toBeInTheDocument();
    expect(screen.getByText("Coquille")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("une erreur de chargement affiche le message de l'API et « Réessayer » rejoue le chargement", async () => {
    let shouldFail = true;
    renderScreen({
      loader: async () => {
        if (shouldFail) {
          shouldFail = false;
          throw new ApiError("Collecte impossible pour le moment.", 503, "UNAVAILABLE");
        }
      },
      component: () => <p>Écran chargé</p>,
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Collecte impossible pour le moment.");
    expect(screen.getByText("Coquille")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));

    expect(await screen.findByText("Écran chargé")).toBeInTheDocument();
    expect(screen.getByText("Coquille")).toBeInTheDocument();
  });
});
