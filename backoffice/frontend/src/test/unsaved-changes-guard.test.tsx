import { fireEvent, render, screen } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { UnsavedChangesGuard } from "@/components/shared/UnsavedChangesGuard";

function EditPage() {
  const [dirty, setDirty] = useState(false);
  return (
    <div>
      <h1>Modifier</h1>
      <label>
        Nom
        <input aria-label="Nom" onChange={(event) => setDirty(event.target.value !== "")} />
      </label>
      <UnsavedChangesGuard enabled={dirty} />
      <Link to="/">Accueil</Link>
    </div>
  );
}

function renderApp() {
  const rootRoute = createRootRoute({ component: () => <Outlet /> });
  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => (
      <div>
        <h1>Accueil</h1>
        {/* Les routes de ce test ne font pas partie de l'arbre applicatif enregistré. */}
        {/* @ts-expect-error "/edit" n'existe que dans le routeur de test */}
        <Link to="/edit">Modifier</Link>
      </div>
    ),
  });
  const editRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/edit",
    component: EditPage,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([homeRoute, editRoute]),
    history: createMemoryHistory({ initialEntries: ["/edit"] }),
  });
  return render(<RouterProvider router={router} />);
}

function dispatchBeforeUnload(): Event {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event;
}

describe("UnsavedChangesGuard", () => {
  it("laisse partir sans confirmation quand rien n'a été modifié", async () => {
    renderApp();
    expect(await screen.findByRole("heading", { name: "Modifier" })).toBeInTheDocument();
    expect(dispatchBeforeUnload().defaultPrevented).toBe(false);

    fireEvent.click(screen.getByRole("link", { name: "Accueil" }));

    expect(await screen.findByRole("heading", { name: "Accueil" })).toBeInTheDocument();
  });

  it("demande confirmation avant de quitter et protège la fermeture de l'onglet", async () => {
    renderApp();
    expect(await screen.findByRole("heading", { name: "Modifier" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: "Awa" } });
    // Fermeture ou rechargement de l'onglet : le navigateur doit être averti.
    expect(dispatchBeforeUnload().defaultPrevented).toBe(true);

    fireEvent.click(screen.getByRole("link", { name: "Accueil" }));
    expect(
      await screen.findByRole("alertdialog", { name: "Modifications non enregistrées" }),
    ).toBeInTheDocument();
    // Le fond est masqué aux lecteurs d'écran pendant que le dialogue est ouvert.
    expect(screen.getByRole("heading", { name: "Modifier", hidden: true })).toBeInTheDocument();

    // Rester : le dialogue se ferme et la page ne change pas.
    fireEvent.click(screen.getByRole("button", { name: "Rester sur la page" }));
    expect(await screen.findByRole("heading", { name: "Modifier" })).toBeInTheDocument();

    // Quitter sans enregistrer : la navigation reprend.
    fireEvent.click(screen.getByRole("link", { name: "Accueil" }));
    expect(
      await screen.findByRole("alertdialog", { name: "Modifications non enregistrées" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Quitter sans enregistrer" }));
    expect(await screen.findByRole("heading", { name: "Accueil" })).toBeInTheDocument();
  });
});
