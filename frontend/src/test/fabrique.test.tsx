import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { VideoDialog } from "@/components/shared/VideoDialog";
import { FabriquePage } from "@/features/fabrique/FabriquePage";
import { gaugeWidth } from "@/features/fabrique/figures";
import {
  FabriqueHero,
  FiguresSection,
  JoinSection,
  MissionsSection,
  PedagogySection,
} from "@/features/fabrique/sections";

import { renderWithRouter } from "./render";

const FIGURES = [
  { value: 95, suffix: "%", label: "Insertion", icon: "briefcase" },
  { value: 100, suffix: "%", label: "Certifications", icon: "award" },
  { value: 99, suffix: "%", label: "Contrat", icon: "" },
  { value: 120, suffix: "+", label: "Apprenant·es", icon: "" },
  { value: 54, suffix: "%", label: "Femmes formées", icon: "" },
];

describe("gaugeWidth", () => {
  it("donne la part d'une jauge pour un pourcentage, bornée entre 0 et 100", () => {
    expect(gaugeWidth({ value: 54, suffix: "%", label: "" })).toBe(54);
    expect(gaugeWidth({ value: 140, suffix: " % ", label: "" })).toBe(100);
  });

  it("ne dessine pas de jauge pour un chiffre qui n'est pas un pourcentage", () => {
    expect(gaugeWidth({ value: 120, suffix: "+", label: "" })).toBeNull();
    expect(gaugeWidth({ value: 12, label: "" })).toBeNull();
  });
});

describe("FabriqueHero", () => {
  it("affiche le titre, le texte et ouvre la vidéo de « Notre histoire »", async () => {
    await renderWithRouter(
      <FabriqueHero
        hero={{ title: "Découvrez la Fabrique", description: "Un espace de formation." }}
        videoUrl="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      />,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Découvrez la Fabrique" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Un espace de formation.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Voir la vidéo" }));
    expect(await screen.findByTitle("Découvrez la Fabrique")).toHaveAttribute(
      "src",
      expect.stringContaining("youtube-nocookie.com/embed/dQw4w9WgXcQ"),
    );
  });

  it("sans vidéo ni titre : pas de bouton vidéo, titre par défaut", async () => {
    await renderWithRouter(<FabriqueHero hero={undefined} />);
    expect(screen.getByRole("heading", { level: 1, name: "La Fabrique" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Voir la vidéo" })).not.toBeInTheDocument();
  });
});

describe("PedagogySection", () => {
  const pedagogy = {
    eyebrow: "Notre pédagogie",
    title: "Une pédagogie active et inclusive",
    items: [
      { title: "Apprentissage par projet", text: "Des projets concrets." },
      { title: "Pair programming", text: "On code à deux." },
      { title: "Inclusion et diversité", text: "Sans prérequis de diplôme." },
    ],
  };

  it("affiche une pastille par carte et le contenu de la première", async () => {
    await renderWithRouter(<PedagogySection pedagogy={pedagogy} />);
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "Apprentissage par projet" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Des projets concrets.");
  });

  it("change de contenu au clic et au clavier", async () => {
    await renderWithRouter(<PedagogySection pedagogy={pedagogy} />);
    fireEvent.click(screen.getByRole("tab", { name: "Inclusion et diversité" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Sans prérequis de diplôme.");

    fireEvent.keyDown(screen.getByRole("tablist"), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Apprentissage par projet" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Des projets concrets.");

    fireEvent.keyDown(screen.getByRole("tablist"), { key: "End" });
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Sans prérequis de diplôme.");
  });

  it("affiche l'image de la carte choisie, sinon l'image par défaut de la section", async () => {
    const { container } = await renderWithRouter(
      <PedagogySection
        pedagogy={{
          ...pedagogy,
          imageUrl: "/uploads/defaut.png",
          items: [
            { title: "Apprentissage par projet", imageUrl: "/uploads/projet.png" },
            { title: "Pair programming", imageUrl: "" },
          ],
        }}
      />,
    );
    const image = () => container.querySelector("[role=tabpanel] img");
    expect(image()).toHaveAttribute("src", "/uploads/projet.png");
    fireEvent.click(screen.getByRole("tab", { name: "Pair programming" }));
    expect(image()).toHaveAttribute("src", "/uploads/defaut.png");
  });

  it("n'affiche rien sans titre", async () => {
    const { container } = await renderWithRouter(
      <PedagogySection pedagogy={{ ...pedagogy, title: "" }} />,
    );
    expect(container.querySelector("section")).toBeNull();
  });
});

describe("MissionsSection", () => {
  it("affiche une carte par mission saisie", async () => {
    await renderWithRouter(
      <MissionsSection
        missions={{
          eyebrow: "Nos missions",
          title: "Former - Accompagner - Transformer - Inclure",
          items: [
            { icon: "target", title: "Transformer", text: "Guider les entreprises." },
            { icon: "target", title: "Inclure", text: "Investir les territoires." },
            { title: "", text: "Carte sans titre, ignorée." },
          ],
        }}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Former - Accompagner - Transformer - Inclure" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "Inclure" })).toBeInTheDocument();
  });
});

describe("FiguresSection", () => {
  it("présente les 4 premiers chiffres en cartes, avec une jauge pour les pourcentages", async () => {
    await renderWithRouter(
      <FiguresSection
        figures={{
          eyebrow: "Nos chiffres",
          title: "L'impact en quelques données",
          figures: FIGURES,
        }}
      />,
    );
    const cards = screen.getAllByRole("listitem");
    expect(cards).toHaveLength(4);
    expect(within(cards[0]!).getByText("Insertion")).toBeInTheDocument();
    expect(screen.queryByText("Femmes formées")).not.toBeInTheDocument();
    // Trois pourcentages : trois jauges ; « 120 + » n'en a pas.
    expect(cards.filter((card) => card.querySelector("[style]"))).toHaveLength(3);
  });

  it("n'affiche rien sans chiffre", async () => {
    const { container } = await renderWithRouter(
      <FiguresSection figures={{ title: "Nos chiffres", figures: [] }} />,
    );
    expect(container.querySelector("section")).toBeNull();
  });
});

describe("JoinSection", () => {
  it("affiche l'en-tête, les jauges en pourcentage et les liens vers les offres", async () => {
    await renderWithRouter(
      <JoinSection
        join={{ eyebrow: "Rejoignez la Fabrique", title: "Notre Fabrique" }}
        gauges={FIGURES.slice(3)}
      />,
    );
    expect(screen.getByRole("heading", { name: "Notre Fabrique" })).toBeInTheDocument();
    expect(screen.getByText("Femmes formées")).toBeInTheDocument();
    expect(screen.queryByText("Apprenant·es")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Offres en cours" })).toHaveAttribute(
      "href",
      "/la-fabrique/offres",
    );
    expect(screen.getByRole("link", { name: "Nous rejoindre" })).toHaveAttribute(
      "href",
      "/la-fabrique/candidature-spontanee",
    );
  });
});

describe("FabriquePage", () => {
  it("assemble les sections du back-office, sans le bloc « Parlons de votre projet »", async () => {
    await renderWithRouter(
      <FabriquePage
        data={{
          page: {
            page: "fabrique",
            sections: {
              hero: { title: "Découvrez la Fabrique" },
              pedagogy: { title: "Une pédagogie active", items: [{ title: "Par projet" }] },
              figures: { title: "Nos chiffres", figures: FIGURES },
              jobs: { title: "Notre Fabrique" },
            },
          },
        }}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Découvrez la Fabrique" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Une pédagogie active" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Nos chiffres" })).toBeInTheDocument();
    // Les chiffres au-delà des 4 cartes deviennent les jauges du bloc final.
    expect(screen.getByText("Femmes formées")).toBeInTheDocument();
    expect(screen.queryByText("Parlons de votre projet")).not.toBeInTheDocument();
  });
});

describe("VideoDialog", () => {
  it("lit un fichier vidéo envoyé dans le back-office avec le lecteur du navigateur", async () => {
    await renderWithRouter(
      <VideoDialog
        url="/uploads/presentation.mp4"
        title="La Fabrique"
        open
        onOpenChange={() => {}}
      />,
    );
    const video = document.querySelector("video");
    expect(video).toHaveAttribute("src", "/uploads/presentation.mp4");
    expect(video).toHaveAttribute("controls");
  });

  it("ne charge rien tant que la fenêtre est fermée", async () => {
    await renderWithRouter(
      <VideoDialog
        url="https://youtu.be/dQw4w9WgXcQ"
        title="La Fabrique"
        open={false}
        onOpenChange={() => {}}
      />,
    );
    expect(document.querySelector("iframe, video")).toBeNull();
  });
});
