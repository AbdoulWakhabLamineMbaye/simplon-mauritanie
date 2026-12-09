import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ArticleDetailPage, NewsPage } from "@/features/news/NewsPages";
import type { Article, PublicPage } from "@/lib/api/types";

import { renderWithRouter } from "./render";

const article = (index: number, category = "Événement", overrides: Partial<Article> = {}) =>
  ({
    id: `a-${index}`,
    slug: `actu-${index}`,
    title: `Actualité ${index + 1}`,
    subtitle: "",
    excerpt: `Extrait ${index + 1}`,
    content: [],
    coverImageUrl: null,
    gallery: [],
    category,
    linkUrl: null,
    linkLabel: "",
    publishedAt: "2026-11-10T00:00:00.000Z",
    ...overrides,
  }) as unknown as Article;

const page = {
  page: "news",
  sections: { hero: { eyebrow: "Simplon Mauritanie", title: "Actualités" } },
} as PublicPage;

// 7 événements et 2 formations : 2 pages de 6 en tout.
const articles = [
  ...Array.from({ length: 7 }, (_, index) => article(index, "Événement")),
  article(7, "Formations"),
  article(8, "Formations"),
];

describe("NewsPage", () => {
  it("affiche le bandeau, six cartes par page et la pagination", async () => {
    await renderWithRouter(<NewsPage page={page} articles={articles} search={{}} />, {
      path: "/actualites",
    });
    expect(screen.getByRole("heading", { level: 1, name: "Actualités" })).toBeInTheDocument();
    expect(screen.getByText("Simplon Mauritanie")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(6);
    expect(screen.getByRole("link", { name: "Actualité 1" })).toHaveAttribute(
      "href",
      "/actualites/actu-0",
    );
    const pagination = screen.getByRole("navigation", { name: "Pages des actualités" });
    expect(within(pagination).getByRole("button", { name: "Page 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(pagination).getByRole("button", { name: "Page précédente" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("affiche la deuxième page demandée dans l'adresse", async () => {
    await renderWithRouter(<NewsPage page={page} articles={articles} search={{ page: 2 }} />);
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    // Le changement de page est annoncé aux lecteurs d'écran.
    const pagination = screen.getByRole("navigation", { name: "Pages des actualités" });
    expect(within(pagination).getByRole("status")).toHaveTextContent("Page 2 sur 2");
  });

  it("filtre par catégorie, sans pagination quand tout tient sur une page", async () => {
    await renderWithRouter(
      <NewsPage page={page} articles={articles} search={{ rubrique: "Formations" }} />,
    );
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Formations" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.queryByRole("navigation", { name: "Pages des actualités" })).toBeNull();
  });

  it("met la catégorie choisie dans l'adresse et revient à la première page", async () => {
    const { router } = await renderWithRouter(
      <NewsPage page={page} articles={articles} search={{ page: 2 }} />,
      { path: "/actualites?page=2" },
    );
    fireEvent.click(screen.getByRole("button", { name: "Formations" }));
    await waitFor(() => expect(router.state.location.search).toEqual({ rubrique: "Formations" }));
  });

  it("ignore une catégorie inconnue", async () => {
    await renderWithRouter(
      <NewsPage page={page} articles={articles} search={{ rubrique: "Inconnue" }} />,
    );
    expect(screen.getByRole("button", { name: "Toutes" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("article")).toHaveLength(6);
  });

  it("affiche un message sans actualité", async () => {
    await renderWithRouter(<NewsPage page={page} articles={[]} search={{}} />);
    expect(screen.getByText("Aucune actualité publiée pour le moment")).toBeInTheDocument();
  });
});

describe("ArticleDetailPage", () => {
  const full = article(0, "Simplon Mauritanie", {
    title: "Cérémonie de remise des diplômes",
    subtitle: "Vingt-cinq apprenant·es ont reçu leur titre.",
    content: [{ type: "paragraph", lead: "", text: "Le corps de l'article." }],
    coverImageUrl: "/uploads/couverture.jpg",
    gallery: ["/uploads/1.jpg", "/uploads/2.jpg"],
    linkUrl: "https://exemple.com/album",
    linkLabel: "Voir plus",
  });

  it("affiche le bandeau, la photo, le chapô, le corps, la galerie et « Voir plus »", async () => {
    const { container } = await renderWithRouter(<ArticleDetailPage article={full} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Cérémonie de remise des diplômes" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Simplon Mauritanie")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Toutes les actualités/ })).toHaveAttribute(
      "href",
      "/actualites",
    );
    expect(container.querySelector("img[src='/uploads/couverture.jpg']")).not.toBeNull();
    expect(screen.getByText("Vingt-cinq apprenant·es ont reçu leur titre.")).toBeInTheDocument();
    expect(screen.getByText("Le corps de l'article.")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Agrandir la photo/ })).toHaveLength(2);
    const more = screen.getByRole("link", { name: /Voir plus/ });
    expect(more).toHaveAttribute("href", "https://exemple.com/album");
    expect(more).toHaveAttribute("target", "_blank");
  });

  it("reprend l'extrait sans chapô, et n'affiche ni galerie ni lien s'ils sont vides", async () => {
    await renderWithRouter(<ArticleDetailPage article={article(1)} />);
    expect(screen.getByText("Extrait 2")).toBeInTheDocument();
    expect(screen.getByText("Événement")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Agrandir la photo/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Voir plus/ })).not.toBeInTheDocument();
  });

  it("propose d'autres actualités, sauf celle qu'on lit", async () => {
    await renderWithRouter(<ArticleDetailPage article={articles[0]!} articles={articles} />);
    const others = screen.getByRole("region", { name: "D’autres actualités" });
    expect(within(others).getAllByRole("article")).toHaveLength(8);
    expect(within(others).queryByRole("link", { name: "Actualité 1" })).not.toBeInTheDocument();
    expect(within(others).getByRole("link", { name: "Actualité 2" })).toHaveAttribute(
      "href",
      "/actualites/actu-1",
    );
  });

  it("n'affiche pas « D'autres actualités » quand il n'y en a pas d'autre", async () => {
    await renderWithRouter(<ArticleDetailPage article={articles[0]!} articles={[articles[0]!]} />);
    expect(screen.queryByText("D’autres actualités")).not.toBeInTheDocument();
  });

  it("indique une actualité introuvable", async () => {
    await renderWithRouter(<ArticleDetailPage article={null} />);
    expect(screen.getByText("Actualité introuvable")).toBeInTheDocument();
  });
});
