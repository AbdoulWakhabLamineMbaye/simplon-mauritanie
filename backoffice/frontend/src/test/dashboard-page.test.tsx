import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { dashboardGetMock } = vi.hoisted(() => ({
  dashboardGetMock: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    params,
  }: {
    children: ReactNode;
    to: string;
    params?: Record<string, string>;
  }) => <a href={to.replace(/\$(\w+)/g, (_, key: string) => params?.[key] ?? "")}>{children}</a>,
}));

vi.mock("@/lib/api/endpoints", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/endpoints")>();
  return {
    ...actual,
    dashboardApi: { ...actual.dashboardApi, get: dashboardGetMock },
  };
});

import { DashboardPage } from "@/features/dashboard/DashboardPage";
import type { Permission } from "@/lib/api/types";
import { sessionQuery } from "@/lib/session";

function renderDashboard(permissions: Permission[]) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(sessionQuery.queryKey, {
    user: {
      id: "u1",
      email: "awa@simplon.co",
      role: "admin",
      permissions,
      firstName: "Awa",
      lastName: "Diop",
      photo: null,
    },
    expiresAt: null,
    googleLoginEnabled: false,
  } as never);
  return render(
    <QueryClientProvider client={client}>
      <DashboardPage />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  dashboardGetMock.mockResolvedValue({
    content: {
      articles: { published: 4, draft: 1 },
      intakes: { published: 2, draft: 0 },
      jobOffers: { published: 1, draft: 0 },
      trainings: { published: 3, draft: 2 },
      projects: { published: 2, draft: 0 },
      albums: { published: 1, draft: 0 },
    },
    submissions: null,
    newsletter: null,
  });
});

describe("raccourcis d'actions fréquentes (tableau de bord)", () => {
  it("mène en un clic au formulaire de création de chaque contenu autorisé", async () => {
    renderDashboard(["content.edit"]);

    expect(await screen.findByRole("heading", { name: "Actions rapides" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nouvelle actualité" })).toHaveAttribute(
      "href",
      "/contenus/actualites/nouveau",
    );
    expect(screen.getByRole("link", { name: "Nouvelle rentrée" })).toHaveAttribute(
      "href",
      "/contenus/rentrees/nouveau",
    );
    expect(screen.getByRole("link", { name: "Nouvelle offre" })).toHaveAttribute(
      "href",
      "/contenus/offres/nouveau",
    );
    expect(screen.getByRole("link", { name: "Nouvelle formation" })).toHaveAttribute(
      "href",
      "/contenus/formations/nouveau",
    );
    expect(screen.getByRole("link", { name: "Nouveau projet" })).toHaveAttribute(
      "href",
      "/contenus/projets/nouveau",
    );
    expect(screen.getByRole("link", { name: "Nouvel album" })).toHaveAttribute(
      "href",
      "/contenus/galerie/nouveau",
    );
  });

  it("masque les raccourcis sans la permission de modifier les contenus", async () => {
    renderDashboard(["inbox.manage"]);

    expect(await screen.findByRole("heading", { name: /Bonjour Awa/ })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Actions rapides" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Nouvelle|Nouveau/ })).toBeNull();
  });

  it("réserve les raccourcis de réglages à la permission correspondante", async () => {
    renderDashboard(["content.edit", "settings.manage"]);

    expect(
      await screen.findByRole("link", { name: "Nouveau pop-up ou diapositive" }),
    ).toHaveAttribute("href", "/contenus/promotions/nouveau");
  });
});
