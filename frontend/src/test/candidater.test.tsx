import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ApplyAside } from "@/features/apply/ApplyAside";
import { DEFAULT_SETTINGS } from "@/lib/site-settings";
import { ApplyPage } from "@/features/apply/ApplyPage";

import { makeIntake, makeTraining, renderWithRouter } from "./render";

describe("ApplyAside", () => {
  it("présente la candidature en 3 étapes et l'e-mail de contact", async () => {
    await renderWithRouter(<ApplyAside />, {
      settings: { footer: { ...DEFAULT_SETTINGS.footer, email: "contact@simplon.mr" } },
    });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Rejoignez une formation Simplon Mauritanie",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "contact@simplon.mr" })).toHaveAttribute(
      "href",
      "mailto:contact@simplon.mr",
    );
  });

  it("n'affiche pas « Une question ? » sans e-mail", async () => {
    await renderWithRouter(<ApplyAside />, {
      settings: { footer: { ...DEFAULT_SETTINGS.footer, email: "" } },
    });
    expect(screen.queryByText(/Une question/)).not.toBeInTheDocument();
  });
});

describe("ApplyPage", () => {
  const trainings = [
    makeTraining({ id: "t-web", slug: "developpeur-web", title: "Développeur web" }),
  ];

  it("présélectionne la rentrée ouverte de la formation demandée", async () => {
    await renderWithRouter(
      <ApplyPage
        data={{ page: null, intakes: [makeIntake()], trainings }}
        formation="developpeur-web"
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Je candidate" })).toBeInTheDocument();
    const select = screen.getByLabelText(/Rentrée ou formation visée/) as HTMLSelectElement;
    expect(select.value).toBe("intake:i-web");
    // Encadré d'introduction de la première étape.
    expect(
      screen.getByText(
        "La formation visée et vos coordonnées, pour que nous puissions vous recontacter.",
      ),
    ).toBeInTheDocument();
  });

  it("renvoie vers les rentrées quand aucune candidature n'est possible", async () => {
    await renderWithRouter(<ApplyPage data={{ page: null, intakes: [], trainings: [] }} />);
    expect(screen.getByText("Aucune candidature ouverte pour le moment")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir les rentrées" })).toHaveAttribute(
      "href",
      "/rentrees",
    );
  });
});

describe("Textes de la page Candidater (back-office)", () => {
  it("le panneau affiche l'accroche et les étapes de la section « apply »", async () => {
    await renderWithRouter(
      <ApplyAside
        content={{
          eyebrow: "Inscriptions",
          title: "Rejoignez la promotion 2027",
          description: "",
          steps: [{ title: "Choisir" }, { title: "Postuler", text: "En 5 minutes." }],
        }}
      />,
    );
    expect(screen.getByText("Inscriptions")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Rejoignez la promotion 2027",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("En 5 minutes.")).toBeInTheDocument();
  });

  it("le formulaire affiche l'introduction d'étape saisie dans le back-office", async () => {
    await renderWithRouter(
      <ApplyPage
        data={{
          page: {
            page: "intakes",
            sections: { form: { title: "Je candidate", stepIntro1: "Commençons par vous." } },
          },
          intakes: [makeIntake()],
          trainings: [],
        }}
      />,
    );
    expect(screen.getByText("Commençons par vous.")).toBeInTheDocument();
  });
});
