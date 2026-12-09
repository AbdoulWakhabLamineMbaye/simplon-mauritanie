import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HomeBanner } from "@/features/home/HomeBanner";
import { PromotionPopup } from "@/features/home/promotions";
import {
  HomeHero,
  ImpactSection,
  PartnersSection,
  TrainingsSection,
} from "@/features/home/sections";
import type { Promotion, PublicPage } from "@/lib/api/types";

import { makeTraining, renderWithRouter } from "./render";

function makePromotion(overrides: Partial<Promotion> = {}): Promotion {
  return {
    id: "p-1",
    title: "Bannière",
    kind: "slide",
    imageUrl: "/uploads/banniere.png",
    mobileImageUrl: null,
    imageAlt: "",
    headline: "Engagés pour un numérique inclusif",
    text: "Des formations certifiantes.",
    ctaLabel: "Voir nos formations",
    ctaUrl: "/formations",
    videoUrl: null,
    startsAt: null,
    endsAt: null,
    countdownTo: null,
    countdownLabel: "",
    frequency: "always",
    delaySeconds: 0,
    durationSeconds: 8,
    displayOrder: 0,
    status: "published",
    publishedAt: "2026-11-01T00:00:00.000Z",
    ...overrides,
  } as unknown as Promotion;
}

const page = (sections: Record<string, unknown>) => ({ page: "home", sections }) as PublicPage;

describe("HomeBanner", () => {
  const slides = [
    makePromotion(),
    makePromotion({
      id: "p-2",
      headline: "Votre avenir dans le numérique",
      ctaLabel: "Voir les rentrées",
    }),
  ];

  it("n'a qu'un seul titre principal : celui de la diapositive affichée", async () => {
    await renderWithRouter(<HomeBanner slides={slides} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Engagés pour un numérique inclusif",
    );
    expect(screen.getByRole("link", { name: /Voir nos formations/ })).toHaveAttribute(
      "href",
      "/formations",
    );
  });

  it("change de diapositive avec les points, et met le défilement en pause", async () => {
    await renderWithRouter(<HomeBanner slides={slides} />);
    const dots = screen.getAllByRole("button", { name: /Afficher la diapositive/ });
    expect(dots).toHaveLength(2);
    fireEvent.click(dots[1]!);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Votre avenir dans le numérique",
    );
    expect(dots[1]).toHaveAttribute("aria-current", "true");

    const pause = screen.getByRole("button", { name: "Mettre le défilement en pause" });
    fireEvent.click(pause);
    expect(screen.getByRole("button", { name: "Reprendre le défilement" })).toBeInTheDocument();
  });

  it("ouvre la vidéo YouTube dans une fenêtre, sans cookie publicitaire", async () => {
    await renderWithRouter(
      <HomeBanner slides={[makePromotion({ videoUrl: "https://youtu.be/dQw4w9WgXcQ" })]} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Voir la vidéo" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByTitle("Engagés pour un numérique inclusif")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0",
    );
  });

  it("affiche une diapositive sans accroche ni texte comme une affiche", async () => {
    await renderWithRouter(
      <HomeBanner slides={[makePromotion({ headline: "", text: "", ctaLabel: "Je participe" })]} />,
    );
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Je participe/ })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Afficher la diapositive/ }),
    ).not.toBeInTheDocument();
  });
});

describe("HomeHero (bannière de secours)", () => {
  it("affiche le titre du back-office", async () => {
    await renderWithRouter(<HomeHero page={page({ hero: { title: "Le numérique pour tous" } })} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Le numérique pour tous" }),
    ).toBeInTheDocument();
  });
});

describe("TrainingsSection", () => {
  it("affiche l'en-tête et les formations, les mises en avant d'abord", async () => {
    await renderWithRouter(
      <TrainingsSection
        page={page({ trainings: { eyebrow: "Former pour l'emploi", title: "Nos formations" } })}
        trainings={[
          makeTraining({ id: "a", slug: "a", title: "Data analyst" }),
          makeTraining({ id: "b", slug: "b", title: "Devops", isFeatured: true }),
        ]}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Nos formations" })).toBeInTheDocument();
    const titles = screen
      .getAllByRole("article")
      .map((article) => within(article).getByRole("heading").textContent);
    expect(titles).toEqual(["Devops", "Data analyst"]);
  });

  it("ne s'affiche pas sans formation", async () => {
    await renderWithRouter(
      <TrainingsSection page={page({ trainings: { title: "Nos formations" } })} trainings={[]} />,
    );
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("Sections de l'accueil", () => {
  it("ImpactSection affiche les pourcentages en jauges", async () => {
    await renderWithRouter(
      <ImpactSection
        page={page({
          impact: {
            title: "Notre impact",
            figures: [{ value: 54, suffix: "%", label: "Femmes formées" }],
          },
        })}
      />,
    );
    expect(screen.getByRole("heading", { name: "Notre impact" })).toBeInTheDocument();
    expect(screen.getByText("Femmes formées")).toBeInTheDocument();
  });

  it("PartnersSection affiche le texte et le bouton « Devenir partenaire »", async () => {
    await renderWithRouter(
      <PartnersSection
        page={page({
          partners: {
            title: "Nos partenaires",
            ctaLabel: "Devenir partenaire",
            ctaUrl: "/partenariats/demande",
          },
        })}
        partners={[]}
      />,
    );
    expect(screen.getByRole("heading", { name: "Nos partenaires" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Devenir partenaire/ })).toHaveAttribute(
      "href",
      "/partenariats/demande",
    );
  });

  it("une section non publiée ne s'affiche pas", async () => {
    await renderWithRouter(<ImpactSection page={page({})} />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("PromotionPopup", () => {
  it("affiche une affiche en entier, avec son bouton, et se ferme", async () => {
    await renderWithRouter(
      <PromotionPopup
        popups={[
          makePromotion({
            id: "pop",
            kind: "popup",
            headline: "",
            text: "",
            imageAlt: "Mois de l'impact numérique",
            ctaLabel: "Je participe",
          }),
        ]}
      />,
    );
    const dialog = await screen.findByRole("dialog");
    const image = within(dialog).getByRole("img", { name: "Mois de l'impact numérique" });
    expect(image).toHaveClass("object-contain");
    expect(within(dialog).getByRole("link", { name: /Je participe/ })).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Fermer" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
