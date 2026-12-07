import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Stepper } from "@/components/forms/Stepper";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { FocusLayout } from "@/components/layout/FocusLayout";
import { Header } from "@/components/layout/Header";
import { PageHero } from "@/components/layout/PageHero";
import { SlantedHero } from "@/components/layout/SlantedHero";
import { CarouselNav } from "@/components/shared/CarouselNav";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { DEFAULT_SETTINGS } from "@/lib/site-settings";

import { renderWithRouter } from "./render";

const identity = (logoUrl: string, logoInverseUrl: string) => ({
  identity: {
    ...DEFAULT_SETTINGS.identity,
    siteName: "Simplon Mauritanie",
    logoUrl,
    logoInverseUrl,
  },
});

describe("BrandLogo", () => {
  it("affiche le logo normal en thème clair et le logo « fond sombre » en thème sombre", async () => {
    const { container } = await renderWithRouter(<BrandLogo />, {
      settings: identity("/clair.png", "/sombre.png"),
    });
    const images = container.querySelectorAll("img");
    expect([...images].map((img) => img.getAttribute("src"))).toEqual([
      "/clair.png",
      "/sombre.png",
    ]);
    expect(images[0]?.parentElement).toHaveClass("dark:hidden");
    expect(images[1]?.parentElement).toHaveClass("hidden", "dark:contents");
  });

  it("utilise toujours le logo « fond sombre » en version inverse", async () => {
    const { container } = await renderWithRouter(<BrandLogo inverse />, {
      settings: identity("/clair.png", "/sombre.png"),
    });
    expect(container.querySelector("img")).toHaveAttribute("src", "/sombre.png");
  });

  it("revient au logo officiel (SVG) sans logo dans le back-office", async () => {
    await renderWithRouter(<BrandLogo />, { settings: identity("", "") });
    expect(screen.getAllByRole("img", { name: "Simplon Mauritanie" })[0]?.tagName).toBe("svg");
  });
});

describe("SlantedHero", () => {
  it("affiche le titre en <h1>, la pastille par défaut et le lien de retour", async () => {
    await renderWithRouter(
      <SlantedHero title="Devops" back={{ to: "/formations", label: "Toutes les formations" }} />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Devops" })).toBeInTheDocument();
    expect(screen.getByText("Simplon Mauritanie")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Toutes les formations/ })).toHaveAttribute(
      "href",
      "/formations",
    );
  });

  it("affiche la pastille fournie", async () => {
    await renderWithRouter(<SlantedHero title="Nos rentrées" badge="Certifiante" />);
    expect(screen.getByText("Certifiante")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("PageHero", () => {
  it("passe en rouge avec tone=accent", async () => {
    const { container } = await renderWithRouter(
      <PageHero hero={{ title: "Formations" }} fallbackTitle="Formations" tone="accent" />,
    );
    expect(container.querySelector("section")).toHaveClass("bg-brand-accent");
    expect(screen.getByRole("heading", { level: 1, name: "Formations" })).toBeInTheDocument();
  });
});

describe("FocusLayout", () => {
  it("affiche le panneau, le contenu et le retour au site", async () => {
    await renderWithRouter(<FocusLayout aside={<p>Panneau</p>}>Formulaire</FocusLayout>);
    expect(screen.getByText("Panneau")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("Formulaire");
    const back = screen.getAllByRole("link", { name: /Retour au site/ });
    expect(back.length).toBeGreaterThan(0);
    back.forEach((link) => expect(link).toHaveAttribute("href", "/"));
  });
});

describe("SectionHeading", () => {
  const heading = {
    eyebrow: "Nos formations",
    title: "Former pour l'emploi",
    description: "Intro",
  };

  it("variante display : point rouge devant le sur-titre et grand titre", async () => {
    const { container } = await renderWithRouter(
      <SectionHeading heading={heading} variant="display" />,
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("lg:text-6xl");
    expect(container.querySelector("span.rounded-full")).toBeInTheDocument();
    expect(screen.getByText("Intro")).toBeInTheDocument();
  });

  it("ne rend rien sans titre", async () => {
    await renderWithRouter(<SectionHeading heading={{ title: "" }} />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("Stepper", () => {
  it("marque l'étape en cours et coche les étapes passées", async () => {
    await renderWithRouter(<Stepper steps={["Contact", "Profil", "Motivation"]} current={1} />);
    const steps = screen.getAllByRole("listitem").filter((item) => item.textContent);
    expect(steps).toHaveLength(3);
    expect(steps[1]).toHaveAttribute("aria-current", "step");
    expect(steps[0]).toHaveTextContent("Étape terminée : Contact");
    expect(steps[2]).toHaveTextContent("Étape à venir : Motivation");
  });
});

describe("CarouselNav", () => {
  it("ne s'affiche pas tant que le carrousel n'est pas prêt", async () => {
    await renderWithRouter(<CarouselNav api={undefined} label="formations" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("Header", () => {
  it("affiche le bouton d'appel réglé dans le back-office (Paramètres › En-tête)", async () => {
    await renderWithRouter(<Header />, {
      settings: {
        header: { ...DEFAULT_SETTINGS.header, ctaLabel: "Candidater", ctaUrl: "/candidater" },
      },
    });
    expect(screen.getByRole("link", { name: /Candidater/ })).toHaveAttribute("href", "/candidater");
  });

  it("n'affiche pas de bouton sans libellé ou sans lien", async () => {
    await renderWithRouter(<Header />, {
      settings: { header: { ...DEFAULT_SETTINGS.header, ctaLabel: "", ctaUrl: "" } },
    });
    expect(screen.queryByRole("link", { name: /Candidater/ })).not.toBeInTheDocument();
  });
});
