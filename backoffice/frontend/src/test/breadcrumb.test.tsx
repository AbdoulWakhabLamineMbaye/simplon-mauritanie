// src/components/shared/breadcrumb.test.tsx
import { render, screen } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  linkOptions,
} from "@tanstack/react-router";
import { describe, expect, it } from "vitest"; // retirez cette ligne si vos globals sont activés

import { Breadcrumb, type BreadcrumbItem } from "@/components/shared/breadcrumb";

function renderBreadcrumb(items: BreadcrumbItem[]) {
  const rootRoute = createRootRoute();
  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => <Breadcrumb items={items} />,
  });
  const pagesRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/pages",
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([indexRoute, pagesRoute]),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  // `as never` : ce mini-routeur n'est pas celui déclaré dans Register.
  return render(<RouterProvider router={router as never} />);
}

const items: BreadcrumbItem[] = [
  { label: "Pages", link: linkOptions({ to: "/pages" }) },
  { label: "Accueil" },
  { label: "Bannière" },
];

describe("Breadcrumb", () => {
  it("marque le dernier élément comme page courante, sans lien", async () => {
    const { container } = renderBreadcrumb(items);

    const current = await screen.findByText("Bannière");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.closest("a")).toBeNull();
    expect(screen.queryByRole("link", { name: "Bannière" })).toBeNull();
    // `span[aria-current]` : TanStack Link pose son propre aria-current sur un lien actif
    // (ici « Tableau de bord », qui pointe vers la page courante « / »).
    expect(container.querySelectorAll("span[aria-current]")).toHaveLength(1);
  });

  it("ne rend pas le dernier élément cliquable même s'il reçoit un lien", async () => {
    renderBreadcrumb([
      { label: "Pages", link: linkOptions({ to: "/pages" }) },
      { label: "Bannière", link: linkOptions({ to: "/pages" }) },
    ]);

    const current = await screen.findByText("Bannière");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.closest("a")).toBeNull();
  });

  it("garde un lien sur les niveaux qui ont un écran, et du texte simple sinon", async () => {
    renderBreadcrumb(items);

    expect(await screen.findByRole("link", { name: "Pages" })).toHaveAttribute("href", "/pages");
    expect(screen.queryByRole("link", { name: "Accueil" })).toBeNull();
  });

  it("garde l'icône du tableau de bord en premier maillon", async () => {
    renderBreadcrumb(items);

    expect(await screen.findByRole("link", { name: "Tableau de bord" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("refuse une route inexistante à la compilation", () => {
    // @ts-expect-error route inconnue : `tsc` échoue si ce typage disparaît
    linkOptions({ to: "/route-inexistante" });
  });
});
