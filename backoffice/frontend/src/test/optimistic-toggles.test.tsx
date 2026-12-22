import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { GraduationCap } from "lucide-react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

const {
  navigateMock,
  subscriberListMock,
  subscriberUpdateMock,
  userListMock,
  userUpdateMock,
  pageSectionMock,
  pageSaveMock,
  contentGetMock,
  contentUpdateMock,
} = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  subscriberListMock: vi.fn(),
  subscriberUpdateMock: vi.fn(),
  userListMock: vi.fn(),
  userUpdateMock: vi.fn(),
  pageSectionMock: vi.fn(),
  pageSaveMock: vi.fn(),
  contentGetMock: vi.fn(),
  contentUpdateMock: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigateMock,
  // Aucun blocage simulé : la garde « modifications non enregistrées » reste inactive dans ces tests.
  useBlocker: () => ({ status: "idle" }),
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
  linkOptions: (options: unknown) => options,
}));

vi.mock("@/lib/api/endpoints", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/endpoints")>();
  return {
    ...actual,
    newsletterApi: {
      ...actual.newsletterApi,
      list: subscriberListMock,
      update: subscriberUpdateMock,
    },
    usersApi: {
      ...actual.usersApi,
      list: userListMock,
      update: userUpdateMock,
    },
    pagesApi: {
      ...actual.pagesApi,
      section: pageSectionMock,
      save: pageSaveMock,
    },
    contentApi: {
      ...actual.contentApi,
      get: contentGetMock,
      update: contentUpdateMock,
    },
  };
});

import { NewsletterPage, TeamPage } from "@/features/admin/AdminFeatures";
import { CollectionEditor } from "@/features/content/ContentFeature";
import { SectionEditor } from "@/features/pages/PagesFeature";
import type { ContentItem, PageSummary, SessionUser, Subscriber, TeamUser } from "@/lib/api/types";
import type { CollectionDefinition } from "@/lib/collections";
import { contentListQuery, newsletterSubscribersQuery, pagesQuery } from "@/lib/queries";
import { sessionQuery } from "@/lib/session";

function deferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (cause?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function createClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
}

const currentUser: SessionUser = {
  id: "me",
  email: "admin@simplon.co",
  role: "super_admin",
  permissions: ["content.edit", "content.delete", "audience.manage", "users.manage"],
  firstName: "Admin",
  lastName: "Système",
  photo: null,
};

const subscriber: Subscriber = {
  id: "subscriber-1",
  email: "aicha@example.com",
  isActive: true,
  source: "site",
  unsubscribedAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
};

const teamUser: TeamUser = {
  id: "user-1",
  email: "fatou@simplon.co",
  firstName: "Fatou",
  lastName: "Ndiaye",
  phone: "+222 00 00 00",
  photo: null,
  role: "editor",
  isActive: true,
  activatedAt: "2026-01-01T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const pageSummary: PageSummary = {
  id: "accueil",
  label: "Accueil",
  path: "/",
  editable: true,
  sections: [
    {
      key: "hero",
      label: "Hero",
      description: "Introduction",
      status: "published",
      updatedAt: "2026-01-01T00:00:00.000Z",
      updatedBy: null,
    },
  ],
};

const collection: CollectionDefinition = {
  key: "formations",
  path: "trainings",
  one: "training",
  many: "trainings",
  label: "Formations",
  singular: "formation",
  article: "une",
  description: "",
  Icon: GraduationCap,
  editPermission: "content.edit",
  deletePermission: "content.delete",
  titleField: "title",
  columns: [],
  fields: [],
};

const contentItem: ContentItem = {
  id: "formation-1",
  title: "Formation bureautique",
  status: "published",
  publishedAt: "2026-01-01T00:00:00.000Z",
  publishedBy: null,
  createdBy: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("Mises à jour optimistes des bascules", () => {
  it("applique l’abonnement immédiatement et le restaure en cas d’erreur", async () => {
    const pending = deferred<unknown>();
    subscriberListMock.mockResolvedValue([subscriber]);
    subscriberUpdateMock.mockImplementation(() => pending.promise);
    const client = createClient();

    render(
      <QueryClientProvider client={client}>
        <NewsletterPage filters={{}} />
      </QueryClientProvider>,
    );

    const toggle = await screen.findByRole("switch", {
      name: /Abonnement de aicha@example.com/,
    });
    expect(toggle).toBeChecked();

    fireEvent.click(toggle);
    await waitFor(() => expect(toggle).not.toBeChecked());
    expect(subscriberUpdateMock).toHaveBeenCalledWith("subscriber-1", false);

    act(() => pending.reject(new Error("Réseau indisponible")));
    await waitFor(() => expect(toggle).toBeChecked());
  });

  it("applique l’accès d’un compte immédiatement et le restaure en cas d’erreur", async () => {
    const pending = deferred<unknown>();
    userListMock.mockResolvedValue([teamUser]);
    userUpdateMock.mockImplementation(() => pending.promise);
    const client = createClient();
    client.setQueryData(sessionQuery.queryKey, {
      user: currentUser,
      expiresAt: null,
      googleLoginEnabled: false,
    });

    render(
      <QueryClientProvider client={client}>
        <TeamPage filters={{}} />
      </QueryClientProvider>,
    );

    const toggle = await screen.findByRole("switch", { name: /Accès de Fatou Ndiaye/ });
    expect(toggle).toBeChecked();

    fireEvent.click(toggle);
    await waitFor(() => expect(toggle).not.toBeChecked());
    expect(userUpdateMock).toHaveBeenCalledWith("user-1", { isActive: false });

    act(() => pending.reject(new Error("Réseau indisponible")));
    await waitFor(() => expect(toggle).toBeChecked());
  });

  it("applique le statut d’une section au cache dès l’enregistrement, restaure le cache en cas d’erreur mais garde la bascule", async () => {
    const pending = deferred<unknown>();
    pageSectionMock.mockResolvedValue({
      section: {
        page: "accueil",
        pageLabel: "Accueil",
        pagePath: "/",
        key: "hero",
        label: "Hero",
        description: "Introduction",
        fields: [],
        editable: true,
        content: {},
        status: "published",
        updatedAt: "2026-01-01T00:00:00.000Z",
        updatedBy: null,
      },
      icons: [],
    });
    pageSaveMock.mockImplementation(() => pending.promise);
    const client = createClient();
    client.setQueryData(pagesQuery().queryKey, [pageSummary]);

    render(
      <QueryClientProvider client={client}>
        <SectionEditor pageId="accueil" sectionKey="hero" />
      </QueryClientProvider>,
    );

    const toggle = await screen.findByRole("switch");
    expect(toggle).toBeChecked();
    fireEvent.click(toggle);
    expect(toggle).not.toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));
    await waitFor(() =>
      expect(
        client.getQueryData<PageSummary[]>(pagesQuery().queryKey)?.[0]?.sections[0]?.status,
      ).toBe("draft"),
    );

    act(() => pending.reject(new Error("Réseau indisponible")));
    await waitFor(() => {
      expect(
        client.getQueryData<PageSummary[]>(pagesQuery().queryKey)?.[0]?.sections[0]?.status,
      ).toBe("published");
      expect(toggle).not.toBeChecked();
    });
  });

  it("applique le statut d’un contenu au cache dès l’enregistrement, restaure le cache en cas d’erreur mais garde la bascule", async () => {
    const pending = deferred<unknown>();
    contentGetMock.mockResolvedValue(contentItem);
    contentUpdateMock.mockImplementation(() => pending.promise);
    const client = createClient();
    client.setQueryData(sessionQuery.queryKey, {
      user: currentUser,
      expiresAt: null,
      googleLoginEnabled: false,
    });
    client.setQueryData(contentListQuery(collection).queryKey, [contentItem]);

    render(
      <QueryClientProvider client={client}>
        <CollectionEditor collection={collection} itemId="formation-1" />
      </QueryClientProvider>,
    );

    const toggle = await screen.findByRole("switch");
    expect(toggle).toBeChecked();
    fireEvent.click(toggle);
    expect(toggle).not.toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));
    await waitFor(() =>
      expect(
        client.getQueryData<ContentItem[]>(contentListQuery(collection).queryKey)?.[0]?.status,
      ).toBe("draft"),
    );

    act(() => pending.reject(new Error("Réseau indisponible")));
    await waitFor(() => {
      expect(
        client.getQueryData<ContentItem[]>(contentListQuery(collection).queryKey)?.[0]?.status,
      ).toBe("published");
      expect(toggle).not.toBeChecked();
    });
  });
});
