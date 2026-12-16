import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { navigateMock, contentListMock, submissionsListMock } = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  contentListMock: vi.fn(),
  submissionsListMock: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigateMock,
}));

vi.mock("@/lib/api/endpoints", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/endpoints")>();
  return {
    ...actual,
    contentApi: { ...actual.contentApi, list: contentListMock },
    submissionsApi: { ...actual.submissionsApi, list: submissionsListMock },
  };
});

import { CommandPalette } from "@/components/layout/CommandPalette";
import type { Permission } from "@/lib/api/types";
import { sessionQuery } from "@/lib/session";

function renderPalette(permissions: Permission[]) {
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
  return render(
    <QueryClientProvider client={client}>
      <CommandPalette />
    </QueryClientProvider>,
  );
}

async function openPalette() {
  fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  return screen.findByPlaceholderText(/Rechercher un écran/);
}

beforeEach(() => {
  vi.clearAllMocks();
  contentListMock.mockResolvedValue([]);
  submissionsListMock.mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 5 });
});

describe("palette de commandes (Ctrl+K)", () => {
  it("s'ouvre et se referme au clavier, et repart avec une recherche vide", async () => {
    renderPalette(["content.edit"]);
    expect(screen.queryByPlaceholderText(/Rechercher un écran/)).toBeNull();

    const input = await openPalette();
    fireEvent.change(input, { target: { value: "formation" } });
    expect(input).toHaveValue("formation");

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    await waitFor(() => expect(screen.queryByPlaceholderText(/Rechercher un écran/)).toBeNull());

    const reopened = await openPalette();
    expect(reopened).toHaveValue("");
  });

  it("retrouve un écran sans accent et y navigue au clic comme au clavier", async () => {
    renderPalette(["content.edit"]);

    const input = await openPalette();
    fireEvent.change(input, { target: { value: "formation" } });

    // Le nom accessible inclut le groupe (« Formations Site vitrine »).
    await screen.findByRole("option", { name: /^Formations\b/ });
    expect(screen.getByRole("option", { name: /Catégories de formations/ })).toBeInTheDocument();

    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith({ to: "/contenus/formations" }));
    expect(screen.queryByPlaceholderText(/Rechercher un écran/)).toBeNull();
  });

  it("retrouve un contenu par son titre et ouvre sa fiche", async () => {
    contentListMock.mockImplementation(async (path: string) =>
      path === "trainings"
        ? [
            {
              id: "formation-1",
              title: "Développement web",
              status: "published",
              slug: "developpement-web",
              publishedAt: null,
              publishedBy: null,
              createdBy: null,
              updatedAt: "2026-12-10T08:00:00.000Z",
            },
          ]
        : [],
    );
    renderPalette(["content.edit"]);

    const input = await openPalette();
    fireEvent.change(input, { target: { value: "developpement" } });

    fireEvent.click(await screen.findByRole("option", { name: /Développement web/ }));

    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        to: "/contenus/$collection/$id",
        params: { collection: "formations", id: "formation-1" },
      }),
    );
  });

  it("retrouve une demande par son nom et ouvre sa fiche", async () => {
    submissionsListMock.mockResolvedValue({
      items: [
        {
          id: "demande-1",
          kind: "contact",
          status: "new",
          fullName: "Aïcha Diallo",
          email: "aicha@example.com",
          phone: null,
          subject: "Question admission",
          targetId: null,
          data: {},
          attachments: [],
          notes: "",
          readAt: null,
          deletedAt: null,
          createdAt: "2026-12-10T07:00:00.000Z",
          updatedAt: "2026-12-10T07:00:00.000Z",
        },
      ],
      total: 1,
      page: 1,
      pageSize: 5,
    });
    renderPalette(["inbox.manage"]);

    const input = await openPalette();
    fireEvent.change(input, { target: { value: "diallo" } });

    await waitFor(() =>
      expect(submissionsListMock).toHaveBeenCalledWith(
        expect.objectContaining({ search: "diallo", pageSize: 5 }),
      ),
    );
    fireEvent.click(await screen.findByRole("option", { name: /Aïcha Diallo/ }));

    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith({
        to: "/demandes/$id",
        params: { id: "demande-1" },
      }),
    );
  });

  it("sans les droits, ni écrans masqués, ni appels de recherche", async () => {
    renderPalette([]);

    const input = await openPalette();
    expect(screen.queryByRole("option", { name: /Boîte de réception/ })).toBeNull();
    expect(screen.getByRole("option", { name: /^Tableau de bord\b/ })).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "diallo" } });
    await waitFor(() => expect(input).toHaveValue("diallo"));

    expect(submissionsListMock).not.toHaveBeenCalled();
    expect(contentListMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("option", { name: /Aïcha Diallo/ })).toBeNull();
  });
});
