import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { dashboardGetMock, audienceGetMock, contentListMock, submissionsMetaMock } = vi.hoisted(
  () => ({
    dashboardGetMock: vi.fn(),
    audienceGetMock: vi.fn(),
    contentListMock: vi.fn(),
    submissionsMetaMock: vi.fn(),
  }),
);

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
    dashboardApi: { ...actual.dashboardApi, get: dashboardGetMock, audience: audienceGetMock },
    contentApi: { ...actual.contentApi, list: contentListMock },
    submissionsApi: { ...actual.submissionsApi, meta: submissionsMetaMock },
  };
});

import { DashboardPage } from "@/features/dashboard/DashboardPage";
import type { Permission } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { sessionQuery } from "@/lib/session";

function renderDashboard(
  permissions: Permission[],
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } }),
) {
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
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-17T12:00:00.000Z"));
  vi.clearAllMocks();
  audienceGetMock.mockResolvedValue(null);
  contentListMock.mockResolvedValue([]);
  submissionsMetaMock.mockResolvedValue({
    kinds: [
      { kind: "contact", label: "Message de contact", statuses: [], fields: [], breakdowns: [] },
      {
        kind: "training_application",
        label: "Candidature à une formation",
        statuses: [],
        fields: [],
        breakdowns: [],
      },
    ],
    valueLabels: {},
  });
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

afterEach(() => {
  vi.useRealTimers();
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
    expect(screen.queryByRole("heading", { name: "Échéances proches" })).toBeNull();
    expect(contentListMock).not.toHaveBeenCalled();
  });

  it("réserve les raccourcis de réglages à la permission correspondante", async () => {
    renderDashboard(["content.edit", "settings.manage"]);

    expect(
      await screen.findByRole("link", { name: "Nouveau pop-up ou diapositive" }),
    ).toHaveAttribute("href", "/contenus/promotions/nouveau");
  });
});

describe("échéances proches (tableau de bord)", () => {
  it("met en avant les rentrées ouvertes et les offres qui expirent dans les 7 jours", async () => {
    contentListMock.mockImplementation(async (path: string) => {
      if (path === "intakes") {
        return [
          {
            id: "intake-soon",
            title: "Rentrée février",
            status: "published",
            applicationOpensAt: "2026-12-01T00:00:00.000Z",
            applicationClosesAt: "2026-12-22T12:00:00.000Z",
          },
          {
            id: "intake-boundary",
            title: "Rentrée limite",
            status: "published",
            applicationOpensAt: "2026-12-01T00:00:00.000Z",
            applicationClosesAt: "2026-12-24T12:00:00.000Z",
          },
          {
            id: "intake-late",
            title: "Rentrée tardive",
            status: "published",
            applicationOpensAt: "2026-12-01T00:00:00.000Z",
            applicationClosesAt: "2026-12-25T12:00:00.000Z",
          },
          {
            id: "intake-upcoming",
            title: "Rentrée à venir",
            status: "published",
            applicationOpensAt: "2026-12-20T00:00:00.000Z",
            applicationClosesAt: "2026-12-22T12:00:00.000Z",
          },
          {
            id: "intake-closed",
            title: "Rentrée fermée",
            status: "published",
            applicationOpensAt: "2026-11-01T00:00:00.000Z",
            applicationClosesAt: "2026-12-16T23:59:00.000Z",
          },
        ];
      }
      if (path === "job-offers") {
        return [
          {
            id: "offer-today",
            title: "Chargé de projet",
            status: "published",
            deadline: "2026-12-17T00:00:00.000Z",
          },
          {
            id: "offer-soon",
            title: "Formateur web",
            status: "published",
            deadline: "2026-12-20T00:00:00.000Z",
          },
          {
            id: "offer-late",
            title: "Offre janvier",
            status: "published",
            deadline: "2026-12-25T00:00:00.000Z",
          },
        ];
      }
      return [];
    });

    renderDashboard(["content.edit"]);

    expect(await screen.findByRole("heading", { name: "Échéances proches" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Rentrée février/ })).toHaveAttribute(
      "href",
      "/contenus/rentrees/intake-soon",
    );
    expect(screen.getByRole("link", { name: /Chargé de projet/ })).toHaveAttribute(
      "href",
      "/contenus/offres/offer-today",
    );
    expect(screen.getByRole("link", { name: /Formateur web/ })).toHaveAttribute(
      "href",
      "/contenus/offres/offer-soon",
    );
    expect(screen.getByRole("link", { name: /Rentrée limite/ })).toBeInTheDocument();
    expect(screen.getByText("Dans 7 jours")).toBeInTheDocument();
    expect(screen.getByText("Aujourd’hui")).toBeInTheDocument();
    expect(screen.getByText(/Clôture le 22 déc. 2026/)).toBeInTheDocument();
    expect(screen.getByText("Clôture le 20 déc. 2026")).toBeInTheDocument();

    expect(screen.queryByText("Rentrée tardive")).toBeNull();
    expect(screen.queryByText("Rentrée à venir")).toBeNull();
    expect(screen.queryByText("Rentrée fermée")).toBeNull();
    expect(screen.queryByText("Offre janvier")).toBeNull();
  });

  it("ignore les brouillons, qui ne reçoivent pas de candidatures", async () => {
    contentListMock.mockImplementation(async (path: string) =>
      path === "intakes"
        ? [
            {
              id: "intake-draft",
              title: "Rentrée brouillon",
              status: "draft",
              applicationOpensAt: "2026-12-01T00:00:00.000Z",
              applicationClosesAt: "2026-12-19T12:00:00.000Z",
            },
          ]
        : path === "job-offers"
          ? [
              {
                id: "offer-draft",
                title: "Offre brouillon",
                status: "draft",
                deadline: "2026-12-19T00:00:00.000Z",
              },
              {
                id: "offer-published",
                title: "Offre publiée",
                status: "published",
                deadline: "2026-12-22T00:00:00.000Z",
              },
            ]
          : [],
    );

    renderDashboard(["content.edit"]);

    expect(await screen.findByRole("heading", { name: "Échéances proches" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Offre publiée/ })).toBeInTheDocument();
    expect(screen.queryByText("Offre brouillon")).toBeNull();
    expect(screen.queryByText("Rentrée brouillon")).toBeNull();
  });

  it("trie les échéances de la plus proche à la plus lointaine", async () => {
    contentListMock.mockImplementation(async (path: string) =>
      path === "intakes"
        ? [
            {
              id: "intake-1",
              title: "Rentrée dans 5 jours",
              status: "published",
              applicationOpensAt: "2026-12-01T00:00:00.000Z",
              applicationClosesAt: "2026-12-22T10:00:00.000Z",
            },
          ]
        : path === "job-offers"
          ? [
              {
                id: "offer-1",
                title: "Offre dans 2 jours",
                status: "published",
                deadline: "2026-12-19T00:00:00.000Z",
              },
            ]
          : [],
    );

    renderDashboard(["content.edit"]);

    const panel = await screen.findByRole("heading", { name: "Échéances proches" });
    const links = screen.getAllByRole("link", { name: /Clôture le/ });
    expect(panel).toBeInTheDocument();
    expect(links.map((link) => link.textContent)).toEqual([
      expect.stringContaining("Offre dans 2 jours"),
      expect.stringContaining("Rentrée dans 5 jours"),
    ]);
  });
});

describe("rapport d’audience Google Analytics 4 (tableau de bord)", () => {
  it("affiche les visites, les pages vues et les sources des 30 derniers jours", async () => {
    audienceGetMock.mockResolvedValue({
      visits: 1234,
      pageViews: 5678,
      sources: [
        { source: "google / organic", visits: 900 },
        { source: "(direct) / (none)", visits: 334 },
      ],
    });

    renderDashboard(["audience.manage"]);

    expect(await screen.findByRole("heading", { name: "Rapport d’audience" })).toBeInTheDocument();
    expect(screen.getByText("Google Analytics 4 · 30 derniers jours")).toBeInTheDocument();
    expect(screen.getByText("Visites")).toBeInTheDocument();
    const numberPattern = (value: number) => new RegExp(formatNumber(value).replace(/\s/g, "\\s"));
    expect(screen.getByText(numberPattern(1234))).toBeInTheDocument();
    expect(screen.getByText("Pages vues")).toBeInTheDocument();
    expect(screen.getByText(numberPattern(5678))).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sources" })).toBeInTheDocument();
    expect(screen.getByText("google / organic")).toBeInTheDocument();
    expect(screen.getByText("900")).toBeInTheDocument();
    expect(screen.getByText("(direct) / (none)")).toBeInTheDocument();
    expect(screen.getByText("334")).toBeInTheDocument();
  });

  it("masque le rapport quand GA4 n’est pas configuré et gère une liste de sources vide", async () => {
    const withoutReport = renderDashboard(["audience.manage"]);
    expect(await screen.findByRole("heading", { name: /Bonjour Awa/ })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Rapport d’audience" })).toBeNull();
    withoutReport.unmount();

    audienceGetMock.mockResolvedValue({ visits: 0, pageViews: 0, sources: [] });
    renderDashboard(["audience.manage"]);
    expect(await screen.findByRole("heading", { name: "Rapport d’audience" })).toBeInTheDocument();
    expect(screen.getByText("Aucune source sur la période.")).toBeInTheDocument();
  });

  it("ne demande pas le rapport sans la permission d’audience", async () => {
    audienceGetMock.mockResolvedValue({ visits: 1, pageViews: 2, sources: [] });

    renderDashboard(["content.edit"]);

    expect(await screen.findByRole("heading", { name: /Bonjour Awa/ })).toBeInTheDocument();
    expect(audienceGetMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("heading", { name: "Rapport d’audience" })).toBeNull();
  });
});

describe("rafraîchissement automatique (tableau de bord)", () => {
  it("garde les compteurs affichés quand un rafraîchissement échoue", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    dashboardGetMock
      .mockResolvedValueOnce({
        content: { articles: { published: 4, draft: 1 } },
        submissions: null,
        newsletter: null,
      })
      // Puis l'API ne répond plus (redémarrage lors d'un déploiement, coupure courte…).
      .mockRejectedValue(new Error("Service indisponible"));
    // Même réglage qu'en production (main.tsx) : une seule nouvelle tentative.
    const client = new QueryClient({ defaultOptions: { queries: { retry: 1, retryDelay: 10 } } });

    renderDashboard(["content.edit"], client);
    expect(await screen.findByRole("heading", { name: /Bonjour Awa/ })).toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(61_000));
    // Chargement initial + rafraîchissement à 60 s + sa nouvelle tentative.
    expect(dashboardGetMock).toHaveBeenCalledTimes(3);
    expect(screen.getByRole("heading", { name: /Bonjour Awa/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Réessayer/ })).toBeNull();
  });

  it("affiche l'écran d'erreur si le premier chargement échoue", async () => {
    dashboardGetMock.mockRejectedValue(new Error("Service indisponible"));

    renderDashboard(["content.edit"]);

    expect(await screen.findByRole("button", { name: /Réessayer/ })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /Bonjour Awa/ })).toBeNull();
  });
});

describe("évolution des demandes par semaine (tableau de bord)", () => {
  it("affiche le graphique hebdomadaire, sa légende et ses valeurs accessibles", async () => {
    dashboardGetMock.mockResolvedValue({
      content: {},
      newsletter: null,
      submissions: {
        total: 4,
        unread: 1,
        byKind: [
          { kind: "contact", total: 3, unread: 1 },
          { kind: "training_application", total: 1, unread: 0 },
        ],
        byStatus: [{ value: "new", count: 2 }],
        latest: [],
        trend: [{ date: "2026-12-17", count: 4 }],
        weekly: [
          {
            week: "2026-11-09",
            total: 1,
            byKind: [{ kind: "contact", count: 1 }],
          },
          {
            week: "2026-11-16",
            total: 3,
            byKind: [
              { kind: "contact", count: 2 },
              { kind: "training_application", count: 1 },
            ],
          },
        ],
      },
    });

    renderDashboard(["inbox.manage"]);

    expect(
      await screen.findByRole("heading", { name: "Évolution des demandes par semaine" }),
    ).toBeInTheDocument();
    expect(screen.getByText("8 dernières semaines")).toBeInTheDocument();
    const legend = screen.getByRole("list", { name: "Légende des types de demandes" });
    expect(await within(legend).findByText("Message de contact")).toBeInTheDocument();
    expect(within(legend).getByText("Candidature à une formation")).toBeInTheDocument();
    expect(
      screen.getByText(
        /Semaine du 16 novembre 2026 : 3 demandes \(Message de contact : 2, Candidature à une formation : 1\)/,
      ),
    ).toBeInTheDocument();
  });

  it("masque le graphique hebdomadaire sans accès aux demandes", async () => {
    renderDashboard(["content.edit"]);

    expect(await screen.findByRole("heading", { name: /Bonjour Awa/ })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Évolution des demandes par semaine" }),
    ).toBeNull();
  });
});
