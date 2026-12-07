import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { IntakeSessionCard } from "@/components/cards";
import { IntakesSection } from "@/features/intakes/IntakesSection";
import { IntakesPage } from "@/features/intakes/IntakesPage";

import { makeIntake, makeTraining, renderWithRouter } from "./render";

describe("IntakeSessionCard", () => {
  it("rentrée ouverte : durée, campus, date limite et inscription sur la page Candidater", async () => {
    await renderWithRouter(
      <IntakeSessionCard intake={makeIntake()} trainingSlug="developpeur-web" />,
    );
    expect(screen.getByText("7 mois")).toBeInTheDocument();
    expect(screen.getByText("de formation")).toBeInTheDocument();
    expect(screen.getByText("Nouakchott")).toBeInTheDocument();
    expect(screen.getByText(/Candidatures jusqu'au 31 décembre 2099/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /S'inscrire maintenant/ })).toHaveAttribute(
      "href",
      "/candidater?rentree=i-web",
    );
    expect(screen.getByRole("link", { name: /Voir la formation/ })).toHaveAttribute(
      "href",
      "/formations/developpeur-web",
    );
  });

  it("lien de candidature externe : ouvert dans un nouvel onglet", async () => {
    await renderWithRouter(
      <IntakeSessionCard intake={makeIntake({ applyUrl: "https://forms.gle/exemple" })} />,
    );
    const link = screen.getByRole("link", { name: /S'inscrire maintenant/ });
    expect(link).toHaveAttribute("href", "https://forms.gle/exemple");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveTextContent("(site externe)");
  });

  it("rentrée à venir : date d'ouverture des candidatures, sans bouton", async () => {
    await renderWithRouter(
      <IntakeSessionCard
        intake={makeIntake({ phase: "upcoming", applicationOpensAt: "2099-01-15T00:00:00.000Z" })}
      />,
    );
    expect(screen.getByText(/Candidatures dès le 15 janvier 2099/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /S'inscrire/ })).not.toBeInTheDocument();
  });

  it("session commencée : « en cours », sans bouton même si les candidatures sont ouvertes", async () => {
    await renderWithRouter(
      <IntakeSessionCard
        intake={makeIntake({ startsAt: "2026-10-06T08:00:00.000Z", applicationClosesAt: null })}
      />,
    );
    expect(screen.getByText(/Session en cours depuis le 6 octobre 2026/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /S'inscrire/ })).not.toBeInTheDocument();
  });

  it("sans campus : « Simplon Mauritanie »", async () => {
    await renderWithRouter(<IntakeSessionCard intake={makeIntake({ campus: "" })} />);
    expect(screen.getByText("Simplon Mauritanie")).toBeInTheDocument();
  });
});

describe("IntakesSection", () => {
  const heading = { eyebrow: "Nos rentrées", title: "Formations à venir" };

  it("affiche l'en-tête et une carte par rentrée, reliée à sa formation", async () => {
    await renderWithRouter(
      <IntakesSection
        id="a-venir"
        heading={heading}
        intakes={[makeIntake(), makeIntake({ id: "i-2", title: "Cybersécurité" })]}
        trainings={[makeTraining({ id: "t-web", slug: "developpeur-web" })]}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Formations à venir" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getAllByRole("link", { name: /Voir la formation/ })[0]).toHaveAttribute(
      "href",
      "/formations/developpeur-web",
    );
  });

  it("affiche le message prévu quand il n'y a aucune rentrée", async () => {
    await renderWithRouter(
      <IntakesSection
        id="a-venir"
        heading={heading}
        intakes={[]}
        trainings={[]}
        empty={<p>Rien</p>}
      />,
    );
    expect(screen.getByText("Rien")).toBeInTheDocument();
  });

  it("ne s'affiche pas du tout sans rentrée ni message", async () => {
    await renderWithRouter(
      <IntakesSection id="en-cours" heading={heading} intakes={[]} trainings={[]} />,
    );
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("IntakesPage", () => {
  it("prend les en-têtes des deux blocs dans le back-office", async () => {
    await renderWithRouter(
      <IntakesPage
        data={{
          page: {
            page: "intakes",
            sections: {
              open: { title: "Formations à venir" },
              ongoing: { eyebrow: "Nos sessions", title: "Promotions en cours" },
            },
          },
          intakes: [
            makeIntake(),
            makeIntake({ id: "i-2", title: "Data", startsAt: "2026-10-06T08:00:00.000Z" }),
          ],
          trainings: [],
          faqs: [],
        }}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Formations à venir" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Promotions en cours" }),
    ).toBeInTheDocument();
  });
});
