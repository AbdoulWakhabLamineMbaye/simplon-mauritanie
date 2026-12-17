import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { statsMock, getMock, metaMock, notificationsMock } = vi.hoisted(() => ({
  statsMock: vi.fn(),
  getMock: vi.fn(),
  metaMock: vi.fn(),
  notificationsMock: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({
    children,
    to,
    onClick,
    className,
    title,
    "aria-label": ariaLabel,
  }: {
    children?: ReactNode;
    to?: string;
    onClick?: () => void;
    className?: string;
    title?: string;
    "aria-label"?: string;
  }) => (
    <a
      href={typeof to === "string" ? to : "#"}
      onClick={onClick}
      aria-label={ariaLabel}
      className={className}
      title={title}
    >
      {children}
    </a>
  ),
  linkOptions: (options: unknown) => options,
}));

vi.mock("@/lib/api/endpoints", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/endpoints")>();
  return {
    ...actual,
    submissionsApi: {
      ...actual.submissionsApi,
      stats: statsMock,
      get: getMock,
      meta: metaMock,
    },
    notificationsApi: { ...actual.notificationsApi, list: notificationsMock },
  };
});

import { AppShell } from "@/components/layout/AppShell";
import { SubmissionDetail } from "@/features/inbox/InboxFeature";
import type { Permission } from "@/lib/api/types";
import { sessionQuery } from "@/lib/session";

function statsWithUnread(unread: number) {
  return { total: unread, unread, byKind: [], byStatus: [], breakdowns: {} };
}

function renderShell(permissions: Permission[], children: ReactNode = <p>Contenu</p>) {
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
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    googleLoginEnabled: false,
  });
  const view = render(
    <QueryClientProvider client={client}>
      <AppShell>{children}</AppShell>
    </QueryClientProvider>,
  );
  return { client, ...view };
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  notificationsMock.mockResolvedValue({ notifications: [], unreadCount: 0 });
  metaMock.mockResolvedValue({ kinds: [] });
});

describe("pastille de la boîte de réception (coquille)", () => {
  it("affiche le nombre de demandes non lues sur « Boîte de réception »", async () => {
    statsMock.mockResolvedValue(statsWithUnread(3));
    renderShell(["inbox.manage"]);

    // Premier rendu de la coquille : il peut dépasser la seconde accordée par défaut.
    const link = await screen.findByRole(
      "link",
      { name: "Boîte de réception, 3 demande(s) non lue(s)" },
      { timeout: 5000 },
    );
    expect(link).toHaveTextContent("3");
    expect(statsMock).toHaveBeenCalledTimes(1);
  });

  it("ne montre aucune pastille quand il n'y a aucune demande non lue", async () => {
    statsMock.mockResolvedValue(statsWithUnread(0));
    renderShell(["inbox.manage"]);

    expect(await screen.findByRole("link", { name: "Boîte de réception" })).toBeInTheDocument();
    expect(screen.queryByText("0")).toBeNull();
  });

  it("plafonne l'affichage à 99+ tout en annonçant le nombre réel", async () => {
    statsMock.mockResolvedValue(statsWithUnread(150));
    renderShell(["inbox.manage"]);

    const link = await screen.findByRole("link", {
      name: "Boîte de réception, 150 demande(s) non lue(s)",
    });
    expect(link).toHaveTextContent("99+");
    expect(screen.getByText("99+")).toBeInTheDocument();
  });

  it("sans `inbox.manage` : ni entrée, ni appel au compteur", async () => {
    renderShell([]);

    // Lien du logo et entrée du menu portent tous deux ce nom.
    expect(
      (await screen.findAllByRole("link", { name: "Tableau de bord" })).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByRole("link", { name: /Boîte de réception/ })).toBeNull();
    expect(statsMock).not.toHaveBeenCalled();
  });

  it("met le compteur à jour après l'ouverture d'une demande", async () => {
    statsMock.mockResolvedValueOnce(statsWithUnread(1)).mockResolvedValue(statsWithUnread(0));
    getMock.mockResolvedValue({
      id: "d-1",
      kind: "contact",
      status: "new",
      fullName: "Aïcha Diallo",
      email: "aicha@example.com",
      phone: null,
      subject: "Question",
      targetId: null,
      notes: "",
      data: {},
      attachments: [],
      readAt: "2026-12-10T08:00:00.000Z",
      createdAt: "2026-12-10T07:00:00.000Z",
      updatedAt: "2026-12-10T08:00:00.000Z",
      deletedAt: null,
    });
    const { client, rerender } = renderShell(["inbox.manage"]);

    await screen.findByRole("link", { name: "Boîte de réception, 1 demande(s) non lue(s)" });

    // L'ouverture de la fiche (GET /admin/submissions/:id) marque la demande comme lue
    // côté serveur ; la fiche invalide alors les statistiques, dont le compteur.
    rerender(
      <QueryClientProvider client={client}>
        <AppShell>
          <SubmissionDetail id="d-1" />
        </AppShell>
      </QueryClientProvider>,
    );
    await screen.findByText(/Enregistrer/);
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: /demande\(s\) non lue\(s\)/ })).toBeNull(),
    );
    // Au moins le lien du menu et celui du fil d'Ariane de la fiche.
    expect(screen.getAllByRole("link", { name: "Boîte de réception" }).length).toBeGreaterThan(0);
    expect(statsMock).toHaveBeenCalledTimes(2);
  });
});

describe("menu latéral repliable (coquille)", () => {
  function asideAndContent() {
    const aside = document.querySelector("aside")!;
    return { aside, content: aside.nextElementSibling as HTMLElement };
  }

  it("bascule en mode icônes, ajuste le contenu et mémorise le choix", async () => {
    statsMock.mockResolvedValue(statsWithUnread(0));
    renderShell(["inbox.manage"]);

    const toggle = await screen.findByRole("button", { name: "Replier le menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(asideAndContent().aside.className).toContain("w-72");
    expect(asideAndContent().content.className).toContain("lg:pl-72");

    toggle.focus();
    fireEvent.click(toggle);

    expect(screen.getByRole("button", { name: "Déplier le menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.getByRole("button", { name: "Déplier le menu" })).toHaveFocus();
    expect(asideAndContent().aside.className).toContain("w-20");
    expect(asideAndContent().content.className).toContain("lg:pl-20");
    expect(asideAndContent().content.className).not.toContain("lg:pl-72");
    expect(localStorage.getItem("smr_admin_sidebar")).toBe("collapsed");
    // Les libellés restent disponibles pour les lecteurs d'écran (l'info-bulle est portée par un tooltip).
    const inboxLink = screen.getByRole("link", { name: "Boîte de réception" });
    expect(inboxLink).not.toHaveAttribute("title");
    expect(screen.getByText("Pilotage")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Déplier le menu" }));
    expect(asideAndContent().aside.className).toContain("w-72");
    expect(localStorage.getItem("smr_admin_sidebar")).toBe("expanded");
  });

  it("démarre en mode icônes quand le choix mémorisé est le repli", async () => {
    localStorage.setItem("smr_admin_sidebar", "collapsed");
    statsMock.mockResolvedValue(statsWithUnread(3));
    renderShell(["inbox.manage"]);

    expect(await screen.findByRole("button", { name: "Déplier le menu" })).toBeInTheDocument();
    expect(asideAndContent().aside.className).toContain("w-20");
    // La pastille des non-lues reste visible sur l'icône repliée.
    const inboxLink = await screen.findByRole("link", {
      name: "Boîte de réception, 3 demande(s) non lue(s)",
    });
    expect(inboxLink).toHaveTextContent("3");
  });
});

describe("lien d'évitement « Aller au contenu » (coquille)", () => {
  it("est le premier lien, masqué jusqu'au focus, et vise le contenu principal", async () => {
    statsMock.mockResolvedValue(statsWithUnread(0));
    renderShell(["inbox.manage"]);

    const skipLink = await screen.findByRole("link", { name: "Aller au contenu" });
    expect(skipLink).toHaveAttribute("href", "#contenu");
    expect(skipLink.className).toContain("sr-only");
    expect(skipLink.className).toContain("focus:not-sr-only");

    // Avant le menu latéral dans l'ordre du document : c'est le premier arrêt de tabulation.
    const aside = document.querySelector("aside")!;
    expect(skipLink.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    const main = document.getElementById("contenu");
    expect(main?.tagName).toBe("MAIN");
    expect(main).toHaveAttribute("tabindex", "-1");
  });
});
