import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  ApplicationSteps,
  MoreTrainings,
  TrainingDetailHero,
  TrainingSidebar,
  TrainingsCatalog,
  TrainingsStats,
  TrainingTile,
} from "@/features/trainings/components";
import type { PublicPage } from "@/lib/api/types";

import { makeCategory, makeTraining, renderWithRouter } from "./render";

const categories = [
  makeCategory({ id: "c-suite", name: "Suite de parcours", slug: "cybersecurite-et-reseaux" }),
  makeCategory({ id: "c-acc", name: "Acculturation", slug: "inclusion-numerique" }),
  makeCategory({ id: "c-vide", name: "Renforcement de capacités", slug: "design" }),
];
const trainings = [
  makeTraining({
    id: "t-cyber",
    slug: "cybersecurite",
    title: "Cybersécurité",
    categoryId: "c-suite",
    summary: "Protéger les systèmes.",
  }),
  makeTraining({
    id: "t-data",
    slug: "data-analyst",
    title: "Data analyst",
    categoryId: "c-suite",
    summary: "Analyser des données.",
  }),
  makeTraining({
    id: "t-agile",
    slug: "methodes-agiles",
    title: "Méthodes agiles",
    categoryId: "c-acc",
    summary: "Travail en équipe.",
  }),
  makeTraining({ id: "t-devops", slug: "devops", title: "Devops", categoryId: "c-acc" }),
];

const page = (sections: Record<string, unknown>) => ({ page: "trainings", sections }) as PublicPage;
const tileTitles = () =>
  screen.getAllByRole("article").map((article) => within(article).getByRole("heading").textContent);

describe("TrainingTile", () => {
  it("affiche le titre, le résumé et mène à la fiche", async () => {
    await renderWithRouter(<TrainingTile training={trainings[0]!} />);
    expect(screen.getByRole("heading", { name: "Cybersécurité" })).toBeInTheDocument();
    expect(screen.getByText("Protéger les systèmes.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cybersécurité" })).toHaveAttribute(
      "href",
      "/formations/cybersecurite",
    );
  });
});

describe("TrainingsCatalog", () => {
  it("affiche toutes les formations et une pastille par catégorie utilisée", async () => {
    await renderWithRouter(
      <TrainingsCatalog trainings={trainings} categories={categories} category={undefined} />,
    );
    expect(screen.getAllByRole("article")).toHaveLength(4);
    const filters = within(screen.getByRole("group", { name: /Filtrer/ })).getAllByRole("button");
    expect(filters.map((button) => button.textContent)).toEqual([
      "Toutes 4",
      "Suite de parcours 2",
      "Acculturation 2",
    ]);
    expect(filters[0]).toHaveAttribute("aria-pressed", "true");
  });

  it("filtre par le slug tiré du nom, et accepte encore l'ancien slug de l'API", async () => {
    await renderWithRouter(
      <TrainingsCatalog
        trainings={trainings}
        categories={categories}
        category="suite-de-parcours"
      />,
    );
    expect(tileTitles()).toEqual(["Cybersécurité", "Data analyst"]);
  });

  it("accepte l'ancien slug de l'API", async () => {
    await renderWithRouter(
      <TrainingsCatalog
        trainings={trainings}
        categories={categories}
        category="inclusion-numerique"
      />,
    );
    expect(tileTitles()).toEqual(["Méthodes agiles", "Devops"]);
  });

  it("met le filtre choisi dans l'adresse", async () => {
    const { router } = await renderWithRouter(
      <TrainingsCatalog trainings={trainings} categories={categories} category={undefined} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /^Acculturation/ }));
    await waitFor(() =>
      expect(router.state.location.search).toEqual({ categorie: "acculturation" }),
    );
  });

  it("cherche sans tenir compte des accents ni des majuscules", async () => {
    await renderWithRouter(
      <TrainingsCatalog
        trainings={trainings}
        categories={categories}
        category={undefined}
        query="SECURITE"
      />,
    );
    expect(tileTitles()).toEqual(["Cybersécurité"]);
    expect(screen.getByText(/1 résultat pour/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Effacer la recherche/ })).toBeInTheDocument();
  });

  it("explique quand la recherche ne trouve rien", async () => {
    await renderWithRouter(
      <TrainingsCatalog
        trainings={trainings}
        categories={categories}
        category={undefined}
        query="zzz"
      />,
    );
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(
      screen.getByText("Aucune formation ne correspond à votre recherche"),
    ).toBeInTheDocument();
  });
});

describe("TrainingSidebar", () => {
  const sidebar = () => (
    <TrainingSidebar
      trainings={trainings}
      categories={categories}
      currentCategoryId="c-acc"
      currentTrainingId="t-devops"
    />
  );

  it("ouvre au départ la catégorie de la formation affichée", async () => {
    await renderWithRouter(sidebar());
    expect(screen.getByRole("button", { name: /^Acculturation/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("button", { name: /^Suite de parcours/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    // La formation en cours est signalée, sans lien ; les autres mènent à leur fiche.
    expect(screen.getByText("Devops", { selector: "[aria-current=page]" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Méthodes agiles" })).toHaveAttribute(
      "href",
      "/formations/methodes-agiles",
    );
  });

  it("ouvre une seule catégorie à la fois, et la referme au second clic", async () => {
    await renderWithRouter(sidebar());
    const suite = screen.getByRole("button", { name: /^Suite de parcours/ });
    fireEvent.click(suite);
    expect(suite).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /^Acculturation/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.getByRole("link", { name: "Data analyst" })).toBeInTheDocument();
    fireEvent.click(suite);
    expect(suite).toHaveAttribute("aria-expanded", "false");
  });

  it("propose le catalogue filtré et la recherche", async () => {
    const { router } = await renderWithRouter(sidebar());
    expect(screen.getAllByRole("link", { name: /Voir dans le catalogue/ })[0]).toHaveAttribute(
      "href",
      "/formations?categorie=suite-de-parcours#catalogue",
    );
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "data" } });
    fireEvent.submit(screen.getByRole("search"));
    await waitFor(() => expect(router.state.location.search).toEqual({ recherche: "data" }));
  });
});

describe("MoreTrainings", () => {
  const many = Array.from({ length: 5 }, (_, index) =>
    makeTraining({
      id: `t-${index}`,
      slug: `f-${index}`,
      title: `Formation ${index}`,
      categoryId: index < 2 ? "c-acc" : "c-suite",
    }),
  );

  it("montre 3 autres formations par page, celles de la même catégorie d'abord", async () => {
    await renderWithRouter(
      <MoreTrainings current={many[0]!} trainings={many} categories={categories} />,
    );
    expect(tileTitles()).toEqual(["Formation 1", "Formation 2", "Formation 3"]);
    expect(screen.getByText(/Page 1/)).toHaveTextContent("Page 1 sur 2");
    expect(screen.getByRole("button", { name: "Formations précédentes" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Formations suivantes" }));
    expect(tileTitles()).toEqual(["Formation 4"]);
    expect(screen.getByRole("button", { name: "Formations suivantes" })).toBeDisabled();
  });

  it("ne s'affiche pas sans autre formation", async () => {
    await renderWithRouter(
      <MoreTrainings current={many[0]!} trainings={[many[0]!]} categories={categories} />,
    );
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("TrainingsStats", () => {
  it("affiche les chiffres et le bouton du back-office", async () => {
    await renderWithRouter(
      <TrainingsStats
        page={page({
          stats: {
            eyebrow: "Identifier, former, impacter",
            title: "Nos formations en chiffres",
            figures: [
              { value: 95, suffix: "%", label: "Taux d'insertion" },
              { value: 29, suffix: "+", label: "Projets réalisés" },
            ],
            ctaLabel: "Le futur se code ici",
            ctaUrl: "/rentrees",
          },
        })}
      />,
    );
    expect(screen.getByRole("heading", { name: "Nos formations en chiffres" })).toBeInTheDocument();
    expect(screen.getByText("Taux d'insertion")).toBeInTheDocument();
    expect(screen.getByText("95")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Le futur se code ici/ })).toHaveAttribute(
      "href",
      "/rentrees",
    );
  });

  it("ne s'affiche pas sans section publiée", async () => {
    await renderWithRouter(<TrainingsStats page={page({})} />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("ApplicationSteps", () => {
  it("numérote les étapes du back-office", async () => {
    await renderWithRouter(
      <ApplicationSteps
        page={page({
          process: {
            title: "Les étapes pour intégrer la formation",
            steps: [
              { title: "Candidature" },
              { title: "Entretien", text: "Par téléphone." },
              { title: "Intégration" },
            ],
          },
        })}
      />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Étape 1Candidature");
    expect(items[1]).toHaveTextContent("Par téléphone.");
    expect(items[2]).toHaveTextContent("Étape 3Intégration");
  });
});

describe("TrainingDetailHero", () => {
  it("affiche le titre, l'étiquette et le retour aux formations", async () => {
    await renderWithRouter(<TrainingDetailHero title="Devops" badge="Certifiante" />);
    expect(screen.getByRole("heading", { level: 1, name: "Devops" })).toBeInTheDocument();
    expect(screen.getByText("Certifiante")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Toutes les formations/ })).toHaveAttribute(
      "href",
      "/formations",
    );
  });
});
