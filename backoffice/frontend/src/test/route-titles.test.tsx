import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { APP_TITLE_SUFFIX } from "@/lib/page-title";
import { sessionQuery } from "@/lib/session";
import { routeTree } from "@/routeTree.gen";

const user = {
  id: "u1",
  email: "awa@example.com",
  role: "super_admin" as const,
  permissions: ["content.edit", "inbox.manage", "audience.manage", "users.manage", "audit.read"],
  firstName: "Awa",
  lastName: "Diop",
  photo: null,
};

function openAt(path: string) {
  vi.stubGlobal("fetch", () => new Promise(() => undefined));
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(sessionQuery.queryKey, {
    user,
    expiresAt: null,
    googleLoginEnabled: false,
  } as never);
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("titre de l'onglet par écran", () => {
  it.each([
    ["/", "Tableau de bord"],
    ["/contenus/formations/nouveau", "Nouveau : formation"],
    ["/contenus/projets/un-identifiant", "Modifier un projet"],
    ["/demandes", "Boîte de réception"],
    ["/demandes?trashed=true", "Corbeille"],
    ["/equipe", "Équipe"],
    ["/contenus/inconnue", "Page introuvable"],
    ["/nimporte-quoi", "Page introuvable"],
  ])("%s → « %s »", async (path, screen) => {
    openAt(path);
    await waitFor(() => expect(document.title).toBe(`${screen} — ${APP_TITLE_SUFFIX}`), {
      timeout: 5000,
    });
  });
});
