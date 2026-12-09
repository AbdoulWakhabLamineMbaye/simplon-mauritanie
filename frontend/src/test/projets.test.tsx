import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageNumbers } from "@/components/shared/PageNumbers";
import { ProjectDetailPage, ProjectsPage } from "@/features/projects/ProjectsPages";
import type { Project, PublicPage } from "@/lib/api/types";

import { renderWithRouter } from "./render";

const project = (index: number, overrides: Partial<Project> = {}) =>
  ({
    id: `p-${index}`,
    slug: `projet-${index}`,
    title: `Projet ${index + 1}`,
    summary: `Résumé ${index + 1}`,
    description: "",
    objectives: [],
    results: [],
    imageUrl: null,
    gallery: [],
    partnerNames: "",
    period: "",
    location: "",
    isFeatured: false,
    displayOrder: index,
    publishedAt: "2026-03-06T00:00:00.000Z",
    ...overrides,
  }) as unknown as Project;

const page = {
  page: "projects",
  sections: { hero: { eyebrow: "Simplon Mauritanie", title: "Nos projets" } },
} as PublicPage;
const projects = Array.from({ length: 8 }, (_, index) => project(index));

describe("ProjectsPage", () => {
  it("affiche le bandeau, six projets par page et la pagination", async () => {
    await renderWithRouter(<ProjectsPage page={page} projects={projects} />);
    expect(screen.getByRole("heading", { level: 1, name: "Nos projets" })).toBeInTheDocument();
    expect(screen.getByText("Simplon Mauritanie")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(6);
    expect(screen.getByRole("link", { name: "Projet 1" })).toHaveAttribute(
      "href",
      "/projets/projet-0",
    );
    const pagination = screen.getByRole("navigation", { name: "Pages des projets" });
    expect(within(pagination).getByRole("button", { name: "Page 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("affiche la page demandée, et la met dans l'adresse au clic", async () => {
    const { router } = await renderWithRouter(
      <ProjectsPage page={page} projects={projects} current={2} />,
      { path: "/projets?page=2" },
    );
    expect(screen.getAllByRole("article")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Page 1" }));
    await waitFor(() => expect(router.state.location.search).toEqual({}));
  });

  it("ramène une page hors limites à la dernière", async () => {
    await renderWithRouter(<ProjectsPage page={page} projects={projects} current={99} />);
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  });

  it("affiche un message sans projet", async () => {
    await renderWithRouter(<ProjectsPage page={null} projects={[]} />);
    expect(screen.getByRole("heading", { level: 1, name: "Nos projets" })).toBeInTheDocument();
    expect(screen.getByText("Aucun projet publié pour le moment")).toBeInTheDocument();
  });
});

describe("PageNumbers", () => {
  it("garde les flèches focalisables en bout de liste et n'affiche rien avec une page", async () => {
    const { rerender } = await renderWithRouter(
      <PageNumbers page={1} pages={3} onChange={() => {}} label="Pages" />,
    );
    expect(screen.getByRole("button", { name: "Page précédente" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByRole("button", { name: "Page suivante" })).toHaveAttribute(
      "aria-disabled",
      "false",
    );
    // Le changement de page est annoncé aux lecteurs d'écran.
    expect(screen.getByRole("status")).toHaveTextContent("Page 1 sur 3");
    rerender(<PageNumbers page={1} pages={1} onChange={() => {}} label="Pages" />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});

describe("ProjectDetailPage", () => {
  const full = project(0, {
    title: "Numer'elles",
    description: "Formations et ateliers citoyenneté.",
    objectives: ["Renforcer l'autonomisation économique des jeunes femmes."],
    results: ["23 bénéficiaires", "4 ateliers"],
    imageUrl: "/uploads/couverture.jpg",
    gallery: ["/uploads/1.jpg", "/uploads/2.jpg"],
    period: "2026",
    location: "Nouakchott",
  });

  it("affiche le bandeau et les blocs de la maquette", async () => {
    await renderWithRouter(<ProjectDetailPage project={full} />);
    expect(screen.getByRole("heading", { level: 1, name: "Numer'elles" })).toBeInTheDocument();
    expect(screen.getByText("Nos projets")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Tous les projets/ })).toHaveAttribute(
      "href",
      "/projets",
    );
    const titles = within(screen.getByRole("article"))
      .getAllByRole("heading", { level: 2 })
      .map((h) => h.textContent);
    expect(titles).toEqual([
      "Description",
      "Objectifs",
      "Résultats",
      "Informations du projet",
      "Galerie",
    ]);
    // Un seul objectif : un paragraphe ; plusieurs résultats : une liste.
    expect(
      screen.getByText("Renforcer l'autonomisation économique des jeunes femmes.").tagName,
    ).toBe("P");
    expect(screen.getByText("23 bénéficiaires").closest("li")).not.toBeNull();
    expect(screen.getByText("Date de publication")).toBeInTheDocument();
    expect(screen.getByText("Nouakchott")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Agrandir la photo/ })).toHaveLength(2);
  });

  it("n'affiche que les blocs renseignés, avec le résumé à défaut de description", async () => {
    await renderWithRouter(<ProjectDetailPage project={project(1)} />);
    expect(screen.getByText("Résumé 2")).toBeInTheDocument();
    const titles = within(screen.getByRole("article"))
      .getAllByRole("heading", { level: 2 })
      .map((h) => h.textContent);
    expect(titles).toEqual(["Description", "Informations du projet"]);
  });

  it("indique un projet introuvable", async () => {
    await renderWithRouter(<ProjectDetailPage project={null} />);
    expect(screen.getByText("Projet introuvable")).toBeInTheDocument();
  });
});
