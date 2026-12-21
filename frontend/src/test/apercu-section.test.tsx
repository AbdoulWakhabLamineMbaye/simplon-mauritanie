import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PublicPage } from "@/lib/api/types";
import { routeTree } from "@/routeTree.gen";

const {
  pageMock,
  trainingsMock,
  testimonialsMock,
  projectsMock,
  articlesMock,
  partnersMock,
  albumsMock,
  pressArticlesMock,
  promotionsMock,
} = vi.hoisted(() => ({
  pageMock: vi.fn(),
  trainingsMock: vi.fn(),
  testimonialsMock: vi.fn(),
  projectsMock: vi.fn(),
  articlesMock: vi.fn(),
  partnersMock: vi.fn(),
  albumsMock: vi.fn(),
  pressArticlesMock: vi.fn(),
  promotionsMock: vi.fn(),
}));

vi.mock("@/lib/api/public", () => ({
  publicApi: {
    page: pageMock,
    trainings: trainingsMock,
    testimonials: testimonialsMock,
    projects: projectsMock,
    articles: articlesMock,
    partners: partnersMock,
    albums: albumsMock,
    pressArticles: pressArticlesMock,
    promotions: promotionsMock,
  },
}));

const publishedPage = {
  page: "home",
  sections: { hero: { title: "Titre publié" } },
} as unknown as PublicPage;

async function renderPreview() {
  // Le vrai arbre de routes (comme `getRouter`) : la route d'aperçu et ses chargeurs réels,
  // seules les lectures de l'API publique sont simulées ci-dessus.
  const router = createRouter({
    routeTree,
    context: { queryClient: new QueryClient() },
    history: createMemoryHistory({
      initialEntries: ["/apercu-section?page=home&section=hero"],
    }),
  });
  await act(() => router.load());
  render(<RouterProvider router={router} />);
}

function envoieMessage(data: unknown, origin = "http://localhost:5174") {
  fireEvent(
    window,
    new MessageEvent("message", {
      data,
      origin,
    }),
  );
}

describe("route /apercu-section", () => {
  beforeEach(() => {
    pageMock.mockResolvedValue(publishedPage);
    for (const mock of [
      trainingsMock,
      testimonialsMock,
      projectsMock,
      articlesMock,
      partnersMock,
      albumsMock,
      pressArticlesMock,
      promotionsMock,
    ])
      mock.mockResolvedValue([]);
  });

  it("signale qu’elle écoute, puis remplace la section visée par la saisie reçue", async () => {
    const parentPostMessage = vi.spyOn(window, "postMessage");
    await renderPreview();

    expect(await screen.findByRole("heading", { level: 1, name: /Titre publié/ })).toBeTruthy();
    expect(parentPostMessage).toHaveBeenCalledWith({ type: "smr-section-preview-ready" }, "*");

    envoieMessage({
      type: "smr-section-preview",
      page: "home",
      section: "hero",
      content: { title: "Brouillon en cours" },
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: /Brouillon en cours/ }),
    ).toBeTruthy();
  });

  it("ignore un message pour une autre section ou d’une autre origine", async () => {
    await renderPreview();

    expect(await screen.findByRole("heading", { level: 1, name: /Titre publié/ })).toBeTruthy();

    envoieMessage({
      type: "smr-section-preview",
      page: "home",
      section: "formations",
      content: { title: "Section ignorée" },
    });
    envoieMessage(
      {
        type: "smr-section-preview",
        page: "home",
        section: "hero",
        content: { title: "Origine ignorée" },
      },
      "https://evil.example",
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Titre publié");
  });
});
