import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { VideoDialog } from "@/components/shared/VideoDialog";
import { FabriquePage } from "@/features/fabrique/FabriquePage";
import { gaugeWidth } from "@/features/fabrique/figures";
import {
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
  const content = {
    title: "Notre impact en chiffres",
    highlight: "en chiffres",
    figures: [
      { prefix: "+", value: 61000, label: "bénéficiaires", icon: "users" },
      ...FIGURES.slice(1),
      { value: 87, suffix: "%", label: "Recrutés", icon: "" },
    ],
    reportTitle: "Découvrez notre rapport d'impact",
    reportUrl: "/uploads/rapport.pdf",
    reportLabel: "Télécharger notre rapport d'impact",
    closing: "Vous partagez ces engagements ?",
    ctaLabel: "Contactez-nous",
    ctaUrl: "/contact",
  };

  it("affiche la mosaïque : photo, 5 premiers chiffres et carte du rapport", async () => {
    await renderWithRouter(<FiguresSection figures={content} />);
    const title = screen.getByRole("heading", { level: 2, name: "Notre impact en chiffres" });
    expect(within(title).getByText("en chiffres")).toHaveClass("decoration-brand-accent");
    // Photo + 5 chiffres + carte du rapport.
    expect(screen.getAllByRole("listitem")).toHaveLength(7);
    expect(screen.getByText("Femmes formées")).toBeInTheDocument();
    expect(screen.queryByText("Recrutés")).not.toBeInTheDocument();
    // Premier chiffre : fond bleu léger, « + » avant la valeur.
    const first = screen.getByText("bénéficiaires").closest("li")!;
    expect(first).toHaveClass("bg-brand-blue/10");
    expect(first.textContent).toMatch(/^\+ /);
    expect(
      screen.getByRole("link", { name: /Télécharger notre rapport d'impact/ }),
    ).toHaveAttribute("href", "/uploads/rapport.pdf");
    expect(screen.getByText("Vous partagez ces engagements ?")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Contactez-nous/ })).toHaveAttribute(
      "href",
      "/contact",
    );
  });

  it("sans rapport ni bouton : seulement la photo et les chiffres", async () => {
    await renderWithRouter(
      <FiguresSection figures={{ title: "Nos chiffres", figures: FIGURES }} />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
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
              hero: { eyebrow: "Notre Fabrique", title: "Découvrez la Fabrique" },
              pedagogy: { title: "Une pédagogie active", items: [{ title: "Par projet" }] },
              figures: { title: "Nos chiffres", figures: FIGURES },
              jobs: { title: "Notre Fabrique" },
            },
          },
        }}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Découvrez la Fabrique" })).toBeVisible();
    // Bandeau rouge incliné, comme Formations : le sur-titre en pastille, sans bouton vidéo.
    expect(screen.getByText("Notre Fabrique", { selector: "p" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Voir la vidéo" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Une pédagogie active" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Nos chiffres" })).toBeInTheDocument();
    // Le 5ᵉ chiffre est encore une carte ; les suivants deviendraient les jauges du bloc final.
    expect(screen.getByText("Femmes formées")).toBeInTheDocument();
    expect(screen.queryByText("Parlons de votre projet")).not.toBeInTheDocument();
  });
});

describe("FabriquePage › bannière", () => {
  it("garde un titre par défaut quand la bannière n'est pas publiée", async () => {
    await renderWithRouter(<FabriquePage data={{ page: null }} />);
    expect(screen.getByRole("heading", { level: 1, name: "La Fabrique" })).toBeInTheDocument();
    expect(screen.getByText("Simplon Mauritanie")).toBeInTheDocument();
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
