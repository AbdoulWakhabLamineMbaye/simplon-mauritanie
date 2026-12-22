import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { GraduationCap } from "lucide-react";
import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

const {
  getMock,
  updateMock,
  createMock,
  deleteMock,
  navigateMock,
  pageSectionMock,
  pageSaveMock,
  pagesListMock,
  pagesVersionsMock,
  blockerState,
} = vi.hoisted(() => ({
  getMock: vi.fn(),
  updateMock: vi.fn(),
  createMock: vi.fn(),
  deleteMock: vi.fn(),
  navigateMock: vi.fn(),
  pageSectionMock: vi.fn(),
  pageSaveMock: vi.fn(),
  pagesListMock: vi.fn(),
  pagesVersionsMock: vi.fn(),
  // État du blocage demandé par la garde « modifications non enregistrées » au dernier rendu.
  blockerState: { enabled: undefined as boolean | undefined },
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigateMock,
  // Aucun blocage simulé (statut toujours libre), mais on consigne si la garde demande un blocage.
  useBlocker: (opts: { shouldBlockFn: () => boolean }) => {
    blockerState.enabled = opts.shouldBlockFn();
    return { status: "idle" };
  },
  Link: ({
    children,
    to,
    params,
  }: {
    children: ReactNode;
    to?: string;
    params?: Record<string, string>;
  }) => {
    const href = to
      ? Object.entries(params ?? {}).reduce(
          (path, [name, value]) => path.replace(`$${name}`, value),
          to,
        )
      : undefined;
    return <a href={href}>{children}</a>;
  },
  linkOptions: (options: unknown) => options,
}));

vi.mock("@/lib/api/endpoints", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/endpoints")>();
  return {
    ...actual,
    contentApi: {
      ...actual.contentApi,
      get: getMock,
      update: updateMock,
      create: createMock,
      delete: deleteMock,
    },
    pagesApi: {
      ...actual.pagesApi,
      section: pageSectionMock,
      save: pageSaveMock,
      // Sans réglage dans un test, le catalogue est vide (aucune navigation entre sections).
      list: (...args: unknown[]) => pagesListMock(...args) ?? Promise.resolve([]),
      // Sans réglage dans un test, aucune version précédente n'a été conservée.
      versions: (...args: unknown[]) => pagesVersionsMock(...args) ?? Promise.resolve([]),
    },
  };
});

import { FieldsForm } from "@/components/forms/FieldsForm";
import { FieldError } from "@/components/shared/ui-kit";
import { useFieldErrors } from "@/lib/api/use-field-errors";
import { CollectionEditor } from "@/features/content/ContentFeature";
import { SectionEditor } from "@/features/pages/PagesFeature";
import { ApiError } from "@/lib/api/client";
import type { ContentItem, SessionUser } from "@/lib/api/types";
import type { CollectionDefinition } from "@/lib/collections";
import { sessionQuery } from "@/lib/session";

function HookHarness() {
  const [value, setValue] = useState("");
  const field = useFieldErrors("test");
  return (
    <div>
      <label htmlFor="test-nom">Nom</label>
      <input
        id="test-nom"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          field.clear("nom");
        }}
        {...field.props("nom")}
      />
      <FieldError id={field.errorId("nom")} message={field.errors["nom"]} />
      <button
        type="button"
        onClick={() =>
          field.fromError(
            new ApiError("Données invalides", 400, "INVALID_INPUT", [
              { field: "nom", message: "Nom requis" },
            ]),
          )
        }
      >
        Simuler une erreur API
      </button>
    </div>
  );
}

describe("useFieldErrors", () => {
  it("câble aria-invalid et aria-describedby, affiche le message API puis l'efface à la saisie", async () => {
    render(<HookHarness />);

    const input = screen.getByLabelText("Nom");
    expect(input).not.toHaveAttribute("aria-invalid");

    fireEvent.click(screen.getByRole("button", { name: /Simuler/ }));
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));
    expect(input).toHaveAttribute("aria-describedby", "test-nom-error");
    expect(document.getElementById("test-nom-error")).toHaveTextContent("Nom requis");

    fireEvent.change(input, { target: { value: "Aïcha" } });
    await waitFor(() => expect(input).not.toHaveAttribute("aria-invalid"));
    expect(screen.queryByText("Nom requis")).not.toBeInTheDocument();
  });
});

describe("FieldsForm", () => {
  it("surligne le champ fautif et affiche son message, y compris dans une liste", () => {
    render(
      <FieldsForm
        fields={[
          { name: "title", label: "Titre", type: "text", required: true },
          { name: "capacity", label: "Places", type: "number" },
          {
            name: "steps",
            label: "Étapes",
            type: "list",
            itemLabel: "Étape",
            max: 3,
            fields: [{ name: "label", label: "Libellé", type: "text" }],
          },
        ]}
        values={{ title: "", capacity: 0, steps: [{ label: "" }] }}
        errors={{
          title: "Titre trop court",
          "steps.0.label": "Libellé requis",
        }}
        onChange={() => undefined}
      />,
    );

    const title = screen.getByLabelText(/Titre/);
    expect(title).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Titre trop court")).toBeInTheDocument();

    const stepLabel = screen.getByLabelText(/Libellé/);
    expect(stepLabel).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Libellé requis")).toBeInTheDocument();

    expect(screen.getByLabelText(/Places/)).not.toHaveAttribute("aria-invalid");
  });

  it("relie l’erreur d’un champ média au champ par aria-describedby", () => {
    render(
      <FieldsForm
        fields={[{ name: "photo", label: "Photo", type: "image" }]}
        values={{ photo: "" }}
        errors={{ photo: "Image requise" }}
        onChange={() => undefined}
      />,
    );

    const input = screen.getByLabelText(/Photo/);
    expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = input.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy!)).toHaveTextContent("Image requise");
  });
});

describe("CollectionEditor", () => {
  const item: ContentItem = {
    id: "formation-1",
    title: "Formation bureautique",
    status: "published",
    publishedAt: "2026-01-01T00:00:00.000Z",
    publishedBy: null,
    createdBy: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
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
    fields: [{ name: "title", label: "Titre", type: "text", required: true }],
  };
  const user: SessionUser = {
    id: "me",
    email: "admin@simplon.co",
    role: "admin",
    permissions: ["content.edit", "content.delete"],
    firstName: "Admin",
    lastName: "Système",
    photo: null,
  };

  function renderEditor(itemId = "formation-1") {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    client.setQueryData(sessionQuery.queryKey, {
      user,
      expiresAt: null,
      googleLoginEnabled: false,
    });
    render(
      <QueryClientProvider client={client}>
        <CollectionEditor collection={collection} itemId={itemId} />
      </QueryClientProvider>,
    );
  }

  it("affiche l’erreur de champ renvoyée par l’API après un enregistrement refusé", async () => {
    getMock.mockResolvedValue(item);
    updateMock.mockRejectedValue(
      new ApiError("Données invalides — titre : trop court.", 400, "INVALID_INPUT", [
        { field: "title", message: "Le titre est trop court." },
      ]),
    );
    renderEditor();

    const title = await screen.findByLabelText(/^Titre/);
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));

    await waitFor(() => expect(title).toHaveAttribute("aria-invalid", "true"));
    expect(await screen.findByText("Le titre est trop court.")).toBeInTheDocument();
  });

  it("signale une saisie non enregistrée après modification d'un champ", async () => {
    getMock.mockResolvedValue(item);
    renderEditor();

    const title = await screen.findByLabelText(/^Titre/);
    await waitFor(() => expect(blockerState.enabled).toBe(false));

    fireEvent.change(title, { target: { value: "Formation bureautique avancée" } });
    await waitFor(() => expect(blockerState.enabled).toBe(true));
  });

  it("bloque l’enregistrement quand un champ obligatoire est vide", async () => {
    updateMock.mockClear();
    getMock.mockResolvedValue({ ...item, title: "" });
    renderEditor();

    const title = await screen.findByLabelText(/^Titre/);
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));

    await waitFor(() => expect(title).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByText("Ce champ est obligatoire.")).toBeInTheDocument();
    expect(updateMock).not.toHaveBeenCalled();
  });

  it("enregistre avec Ctrl+S comme avec le bouton", async () => {
    getMock.mockResolvedValue(item);
    updateMock.mockResolvedValue(item);
    renderEditor();

    await screen.findByLabelText(/^Titre/);
    fireEvent.keyDown(window, { key: "s", ctrlKey: true });

    await waitFor(() => expect(updateMock).toHaveBeenCalledTimes(1));
    expect(updateMock).toHaveBeenCalledWith(
      "trainings",
      "training",
      "formation-1",
      expect.objectContaining({ title: "Formation bureautique", status: "published" }),
    );
  });

  it("n'enregistre pas avec Ctrl+S quand la confirmation de suppression est ouverte", async () => {
    updateMock.mockClear();
    getMock.mockResolvedValue(item);
    updateMock.mockResolvedValue(item);

    renderEditor();

    await screen.findByLabelText(/^Titre/);

    // Ouvrir la confirmation de suppression
    fireEvent.click(screen.getByRole("button", { name: /Supprimer/ }));

    // Ctrl + S ne doit pas enregistrer pendant que le dialogue est ouvert
    fireEvent.keyDown(await screen.findByRole("alertdialog"), {
      key: "s",
      ctrlKey: true,
    });

    // Fermer le dialogue
    fireEvent.click(screen.getByRole("button", { name: "Annuler" }));

    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

    // Ctrl + S doit fonctionner après la fermeture du dialogue
    fireEvent.keyDown(window, { key: "s", ctrlKey: true });

    await waitFor(() => expect(updateMock).toHaveBeenCalled());

    expect(updateMock).toHaveBeenCalledTimes(1);
  });

  it("ne bloque pas la navigation qui suit une création enregistrée", async () => {
    createMock.mockResolvedValue({ ...item, id: "formation-2", title: "Nouvelle formation" });
    navigateMock.mockReset();
    let blockedWhenNavigating: boolean | undefined;
    navigateMock.mockImplementation(() => {
      blockedWhenNavigating = blockerState.enabled;
    });
    renderEditor("nouveau");

    const title = await screen.findByLabelText(/^Titre/);
    fireEvent.change(title, { target: { value: "Nouvelle formation" } });
    await waitFor(() => expect(blockerState.enabled).toBe(true));

    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));

    await waitFor(() => expect(navigateMock).toHaveBeenCalled());
    expect(createMock).toHaveBeenCalledWith(
      "trainings",
      "training",
      expect.objectContaining({ title: "Nouvelle formation", status: "draft" }),
    );
    expect(navigateMock).toHaveBeenCalledWith({
      to: "/contenus/$collection/$id",
      params: { collection: "formations", id: "formation-2" },
    });
    // L'empreinte enregistrée est rendue avant la navigation (flushSync à la création) :
    // la garde ne doit pas bloquer le départ vers la fiche créée.
    expect(blockedWhenNavigating).toBe(false);
  });

  it("ne bloque pas la navigation qui suit une suppression", async () => {
    getMock.mockResolvedValue(item);
    deleteMock.mockResolvedValue(undefined);
    navigateMock.mockReset();
    let blockedWhenNavigating: boolean | undefined;
    navigateMock.mockImplementation(() => {
      blockedWhenNavigating = blockerState.enabled;
    });
    renderEditor();

    const title = await screen.findByLabelText(/^Titre/);
    fireEvent.change(title, { target: { value: "Formation bureautique avancée" } });
    await waitFor(() => expect(blockerState.enabled).toBe(true));

    fireEvent.click(screen.getByRole("button", { name: /Supprimer/ }));
    const dialog = await screen.findByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Supprimer" }));

    await waitFor(() => expect(navigateMock).toHaveBeenCalled());
    expect(deleteMock).toHaveBeenCalledWith("trainings", "formation-1");
    expect(navigateMock).toHaveBeenCalledWith({
      to: "/contenus/$collection",
      params: { collection: "formations" },
    });
    // Après suppression, l'empreinte est réinitialisée avant la navigation.
    expect(blockedWhenNavigating).toBe(false);
  });
});

describe("SectionEditor", () => {
  it("affiche l’erreur de champ préfixée « content. » renvoyée par l’API", async () => {
    pageSectionMock.mockResolvedValue({
      section: {
        page: "accueil",
        pageLabel: "Accueil",
        pagePath: "/",
        key: "hero",
        label: "Hero",
        description: "Introduction",
        fields: [{ name: "title", label: "Titre", type: "text", required: true }],
        editable: true,
        content: { title: "Accueil" },
        status: "published",
        updatedAt: "2026-01-01T00:00:00.000Z",
        updatedBy: null,
      },
      icons: [],
    });
    pageSaveMock.mockRejectedValue(
      new ApiError("Données invalides — contenu › titre : trop court.", 400, "INVALID_INPUT", [
        { field: "content.title", message: "Le titre est trop court." },
      ]),
    );
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <SectionEditor pageId="accueil" sectionKey="hero" />
      </QueryClientProvider>,
    );

    const title = await screen.findByLabelText(/^Titre/);
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));

    await waitFor(() => expect(title).toHaveAttribute("aria-invalid", "true"));
    expect(await screen.findByText("Le titre est trop court.")).toBeInTheDocument();
  });

  it("signale une saisie non enregistrée après modification d'un champ", async () => {
    pageSectionMock.mockResolvedValue({
      section: {
        page: "accueil",
        pageLabel: "Accueil",
        pagePath: "/",
        key: "hero",
        label: "Hero",
        description: "Introduction",
        fields: [{ name: "title", label: "Titre", type: "text", required: true }],
        editable: true,
        content: { title: "Accueil" },
        status: "published",
        updatedAt: "2026-01-01T00:00:00.000Z",
        updatedBy: null,
      },
      icons: [],
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <SectionEditor pageId="accueil" sectionKey="hero" />
      </QueryClientProvider>,
    );

    const title = await screen.findByLabelText(/^Titre/);
    await waitFor(() => expect(blockerState.enabled).toBe(false));

    fireEvent.change(title, { target: { value: "Bienvenue" } });
    await waitFor(() => expect(blockerState.enabled).toBe(true));
  });

  it("affiche l'aperçu de la section et lui envoie la saisie en cours, sans enregistrer", async () => {
    pageSaveMock.mockClear();
    pageSectionMock.mockResolvedValue({
      section: {
        page: "accueil",
        pageLabel: "Accueil",
        pagePath: "/",
        key: "hero",
        label: "Hero",
        description: "Introduction",
        fields: [{ name: "title", label: "Titre", type: "text", required: true }],
        editable: true,
        content: { title: "Accueil" },
        status: "published",
        updatedAt: "2026-01-01T00:00:00.000Z",
        updatedBy: null,
      },
      icons: [],
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <SectionEditor pageId="accueil" sectionKey="hero" />
      </QueryClientProvider>,
    );

    const frame = (await screen.findByTitle(
      "Aperçu de la section sur le site",
    )) as HTMLIFrameElement;
    expect(frame).toHaveAttribute(
      "src",
      "http://localhost:5173/apercu-section?page=accueil&section=hero",
    );
    const postMessage = vi.spyOn(frame.contentWindow!, "postMessage");
    // Le cadre signale qu'il écoute (après l'hydratation sur le site) : c'est ce signal,
    // et non l'événement `load`, qui autorise le premier envoi.
    fireEvent(
      window,
      new MessageEvent("message", {
        data: { type: "smr-section-preview-ready" },
        source: frame.contentWindow,
      }),
    );

    const title = await screen.findByLabelText(/^Titre/);
    fireEvent.change(title, { target: { value: "Bienvenue" } });

    await waitFor(() =>
      expect(postMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "smr-section-preview",
          page: "accueil",
          section: "hero",
          content: expect.objectContaining({ title: "Bienvenue" }),
        }),
        "http://localhost:5173",
      ),
    );
    expect(pageSaveMock).not.toHaveBeenCalled();
  });

  it("bloque l’enregistrement quand un champ obligatoire est vide", async () => {
    pageSaveMock.mockClear();
    pageSectionMock.mockResolvedValue({
      section: {
        page: "accueil",
        pageLabel: "Accueil",
        pagePath: "/",
        key: "hero",
        label: "Hero",
        description: "Introduction",
        fields: [{ name: "title", label: "Titre", type: "text", required: true }],
        editable: true,
        content: { title: "" },
        status: "published",
        updatedAt: "2026-01-01T00:00:00.000Z",
        updatedBy: null,
      },
      icons: [],
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <SectionEditor pageId="accueil" sectionKey="hero" />
      </QueryClientProvider>,
    );

    const title = await screen.findByLabelText(/^Titre/);
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));

    await waitFor(() => expect(title).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByText("Ce champ est obligatoire.")).toBeInTheDocument();
    expect(pageSaveMock).not.toHaveBeenCalled();
  });

  it("enregistre avec Ctrl+S comme avec le bouton", async () => {
    pageSectionMock.mockResolvedValue({
      section: {
        page: "accueil",
        pageLabel: "Accueil",
        pagePath: "/",
        key: "hero",
        label: "Hero",
        description: "Introduction",
        fields: [{ name: "title", label: "Titre", type: "text", required: true }],
        editable: true,
        content: { title: "Accueil" },
        status: "published",
        updatedAt: "2026-01-01T00:00:00.000Z",
        updatedBy: null,
      },
      icons: [],
    });
    pageSaveMock.mockResolvedValue({});
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <SectionEditor pageId="accueil" sectionKey="hero" />
      </QueryClientProvider>,
    );

    await screen.findByLabelText(/^Titre/);
    fireEvent.keyDown(window, { key: "s", ctrlKey: true });

    await waitFor(() => expect(pageSaveMock).toHaveBeenCalledTimes(1));
    expect(pageSaveMock).toHaveBeenCalledWith("accueil", "hero", { title: "Accueil" }, "published");
  });

  it("n'enregistre pas avec Ctrl+S une section non modifiable", async () => {
    pageSectionMock.mockResolvedValue({
      section: {
        page: "accueil",
        pageLabel: "Accueil",
        pagePath: "/",
        key: "hero",
        label: "Hero",
        description: "Introduction",
        fields: [{ name: "title", label: "Titre", type: "text", required: true }],
        editable: false,
        content: { title: "Accueil" },
        status: "published",
        updatedAt: "2026-01-01T00:00:00.000Z",
        updatedBy: null,
      },
      icons: [],
    });
    pageSaveMock.mockClear();
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <SectionEditor pageId="accueil" sectionKey="hero" />
      </QueryClientProvider>,
    );

    await screen.findByLabelText(/^Titre/);
    fireEvent.keyDown(window, { key: "s", ctrlKey: true });

    // La mutation part de façon asynchrone : sans cette attente, le test passerait même sans la garde.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(pageSaveMock).not.toHaveBeenCalled();
  });

  // Deux lectures simulées pour la section « hero » : le chargement initial (« Accueil »), puis la
  // relecture après enregistrement, qui renvoie le contenu sauvegardé — comme l'API réelle.
  function rendSectionHero(savedTitle = "Accueil", editable = true) {
    const section = (title: string) => ({
      section: {
        page: "accueil",
        pageLabel: "Accueil",
        pagePath: "/",
        key: "hero",
        label: "Hero",
        description: "Introduction",
        fields: [{ name: "title", label: "Titre", type: "text", required: true }],
        editable,
        content: { title },
        status: "published",
        updatedAt: "2026-01-01T00:00:00.000Z",
        updatedBy: null,
      },
      icons: [],
    });
    pageSectionMock.mockReset();
    pageSectionMock
      .mockResolvedValueOnce(section("Accueil"))
      .mockResolvedValue(section(savedTitle));
    pageSaveMock.mockReset();
    pageSaveMock.mockResolvedValue({});
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <SectionEditor pageId="accueil" sectionKey="hero" />
      </QueryClientProvider>,
    );
  }

  it("rétablit le contenu chargé, le statut et efface les erreurs, sans enregistrer", async () => {
    rendSectionHero();

    const title = await screen.findByLabelText(/^Titre/);
    // Rien n'a divergé : le bouton n'est pas proposé.
    expect(screen.queryByRole("button", { name: /Rétablir le contenu enregistré/ })).toBeNull();

    fireEvent.change(title, { target: { value: "" } });
    fireEvent.click(screen.getByRole("switch"));
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));
    await waitFor(() => expect(title).toHaveAttribute("aria-invalid", "true"));
    await waitFor(() => expect(blockerState.enabled).toBe(true));

    fireEvent.click(screen.getByRole("button", { name: /Rétablir le contenu enregistré/ }));

    expect(title).toHaveValue("Accueil");
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
    expect(title).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByText("Ce champ est obligatoire.")).toBeNull();
    expect(pageSaveMock).not.toHaveBeenCalled();
    await waitFor(() => expect(blockerState.enabled).toBe(false));
    expect(screen.queryByRole("button", { name: /Rétablir le contenu enregistré/ })).toBeNull();
  });

  it("rétablit la dernière version enregistrée, pas la version initialement chargée", async () => {
    rendSectionHero("Bienvenue");

    const title = await screen.findByLabelText(/^Titre/);
    fireEvent.change(title, { target: { value: "Bienvenue" } });
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));
    await waitFor(() => expect(pageSaveMock).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(blockerState.enabled).toBe(false));

    fireEvent.change(title, { target: { value: "Autre saisie" } });
    await waitFor(() => expect(blockerState.enabled).toBe(true));

    fireEvent.click(screen.getByRole("button", { name: /Rétablir le contenu enregistré/ }));

    expect(title).toHaveValue("Bienvenue");
    await waitFor(() => expect(blockerState.enabled).toBe(false));
  });

  it("liste les versions précédentes et en restaure une en un clic, sans enregistrer", async () => {
    pagesVersionsMock.mockReset();
    pagesVersionsMock.mockResolvedValue([
      {
        id: "v2",
        content: { title: "Version intermédiaire" },
        status: "published",
        updatedBy: { id: "u1", firstName: "Awa", lastName: "Diop", email: "awa@example.com" },
        createdAt: "2026-01-02T10:00:00.000Z",
      },
      {
        id: "v1",
        content: { title: "Première version" },
        status: "draft",
        updatedBy: null,
        createdAt: "2026-01-01T10:00:00.000Z",
      },
    ]);
    rendSectionHero();

    const title = await screen.findByLabelText(/^Titre/);
    const restoreButtons = await screen.findAllByRole("button", { name: "Restaurer" });
    expect(restoreButtons).toHaveLength(2);
    expect(screen.getByText(/par Awa Diop/)).toBeInTheDocument();
    // Chaque version montre un indice de son contenu avant restauration.
    expect(screen.getByText("Version intermédiaire")).toBeInTheDocument();
    expect(screen.getByText("Première version")).toBeInTheDocument();

    fireEvent.click(restoreButtons[0]!);
    expect(title).toHaveValue("Version intermédiaire");
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
    expect(pageSaveMock).not.toHaveBeenCalled();
    await waitFor(() => expect(blockerState.enabled).toBe(true));

    // La version brouillon restaure aussi son statut masqué.
    fireEvent.click(restoreButtons[1]!);
    expect(title).toHaveValue("Première version");
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
  });

  it("affiche un historique vide avant tout enregistrement remplaçant", async () => {
    pagesVersionsMock.mockReset();
    pagesVersionsMock.mockResolvedValue([]);
    rendSectionHero();

    await screen.findByLabelText(/^Titre/);
    expect(await screen.findByText(/Aucune version précédente/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Restaurer" })).toBeNull();
  });

  it("fait apparaître la version remplacée dans l'historique après un enregistrement", async () => {
    pagesVersionsMock.mockReset();
    pagesVersionsMock.mockResolvedValueOnce([]).mockResolvedValue([
      {
        id: "v1",
        content: { title: "Accueil" },
        status: "published",
        updatedBy: null,
        createdAt: "2026-01-01T10:00:00.000Z",
      },
    ]);
    rendSectionHero("Bienvenue");

    const title = await screen.findByLabelText(/^Titre/);
    fireEvent.change(title, { target: { value: "Bienvenue" } });
    fireEvent.click(screen.getByRole("button", { name: /Enregistrer/ }));

    expect(await screen.findByRole("button", { name: "Restaurer" })).toBeInTheDocument();
  });

  it("ne montre que les versions récentes et déplie les autres au clic", async () => {
    pagesVersionsMock.mockReset();
    pagesVersionsMock.mockResolvedValue(
      Array.from({ length: 20 }, (_, i) => ({
        id: `v${20 - i}`,
        content: { title: `Version ${20 - i}` },
        status: "published",
        updatedBy: null,
        createdAt: "2026-01-01T10:00:00.000Z",
      })),
    );
    rendSectionHero();

    await screen.findByLabelText(/^Titre/);
    expect(await screen.findAllByRole("button", { name: "Restaurer" })).toHaveLength(5);

    fireEvent.click(screen.getByRole("button", { name: /Afficher les 20 versions précédentes/ }));
    expect(screen.getAllByRole("button", { name: "Restaurer" })).toHaveLength(20);
  });

  it("propose la navigation entre sections même en lecture seule, mais pas la restauration", async () => {
    pagesListMock.mockReset();
    pagesListMock.mockResolvedValue([
      {
        id: "accueil",
        label: "Accueil",
        path: "/",
        editable: false,
        sections: [
          {
            key: "hero",
            label: "Hero",
            description: "",
            status: "published",
            updatedAt: null,
            updatedBy: null,
          },
          {
            key: "formations",
            label: "Formations",
            description: "",
            status: "published",
            updatedAt: null,
            updatedBy: null,
          },
        ],
      },
    ]);
    pagesVersionsMock.mockReset();
    pagesVersionsMock.mockResolvedValue([
      {
        id: "v1",
        content: { title: "Ancienne version" },
        status: "published",
        updatedBy: null,
        createdAt: "2026-01-01T10:00:00.000Z",
      },
    ]);
    rendSectionHero("Accueil", false);

    await screen.findByLabelText(/^Titre/);
    // Changer de section ne demande aucun droit d'écriture…
    expect(await screen.findByRole("link", { name: /Section suivante/ })).toHaveAttribute(
      "href",
      "/pages/accueil/formations",
    );
    // …mais restaurer une version reste interdit en lecture seule.
    expect(await screen.findByRole("button", { name: "Restaurer" })).toBeDisabled();
  });

  describe("navigation entre sections de la même page", () => {
    const sectionsDeLaPage = [
      { key: "hero", label: "Hero" },
      { key: "formations", label: "Formations" },
      { key: "faq", label: "Questions fréquentes" },
    ];

    function rendSection(sectionKey: string, label: string) {
      pagesListMock.mockResolvedValue([
        {
          id: "accueil",
          label: "Accueil",
          path: "/",
          editable: true,
          sections: sectionsDeLaPage.map((s) => ({
            ...s,
            description: "",
            status: "published",
            updatedAt: null,
            updatedBy: null,
          })),
        },
      ]);
      pageSectionMock.mockResolvedValue({
        section: {
          page: "accueil",
          pageLabel: "Accueil",
          pagePath: "/",
          key: sectionKey,
          label,
          description: "",
          fields: [{ name: "title", label: "Titre", type: "text", required: true }],
          editable: true,
          content: { title: "Accueil" },
          status: "published",
          updatedAt: "2026-01-01T00:00:00.000Z",
          updatedBy: null,
        },
        icons: [],
      });
      const client = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
      });
      render(
        <QueryClientProvider client={client}>
          <SectionEditor pageId="accueil" sectionKey={sectionKey} />
        </QueryClientProvider>,
      );
    }

    it("propose les sections précédente et suivante, sans revenir au catalogue", async () => {
      rendSection("formations", "Formations");

      const previous = await screen.findByRole("link", { name: /Section précédente/ });
      expect(previous).toHaveTextContent("Hero");
      expect(previous).toHaveAttribute("href", "/pages/accueil/hero");

      const next = screen.getByRole("link", { name: /Section suivante/ });
      expect(next).toHaveTextContent("Questions fréquentes");
      expect(next).toHaveAttribute("href", "/pages/accueil/faq");

      expect(screen.getByText("Section 2 sur 3")).toBeInTheDocument();
    });

    it("désactive « précédente » sur la première section de la page", async () => {
      rendSection("hero", "Hero");

      // Attendre le chargement du catalogue : le lien « suivante » n'apparaît qu'avec lui.
      expect(await screen.findByRole("link", { name: /Section suivante/ })).toHaveAttribute(
        "href",
        "/pages/accueil/formations",
      );
      expect(screen.getByRole("button", { name: "Section précédente" })).toBeDisabled();
      expect(screen.getByText("Section 1 sur 3")).toBeInTheDocument();
    });

    it("désactive « suivante » sur la dernière section de la page", async () => {
      rendSection("faq", "Questions fréquentes");

      expect(await screen.findByRole("link", { name: /Section précédente/ })).toHaveAttribute(
        "href",
        "/pages/accueil/formations",
      );
      expect(screen.getByRole("button", { name: "Section suivante" })).toBeDisabled();
      expect(screen.getByText("Section 3 sur 3")).toBeInTheDocument();
    });
  });
});
