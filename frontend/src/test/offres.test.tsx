import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { JobDetailPage, JobsPage } from "@/features/jobs/JobsPages";
import type { JobOffer } from "@/lib/api/types";

import { renderWithRouter } from "./render";

function makeOffer(overrides: Partial<JobOffer> = {}): JobOffer {
  return {
    id: "o-1",
    slug: "formateur-web",
    title: "Formateur·rice web",
    contractType: "cdi",
    summary: "Animer une promotion de développeur·ses web.",
    location: "Nouakchott",
    deadline: "2099-01-31T00:00:00.000Z",
    duration: "",
    description: "Vous animez une promotion.",
    imageUrl: null,
    missions: ["Animer les ateliers"],
    profile: [],
    skills: [],
    ...overrides,
  } as unknown as JobOffer;
}

const page = {
  page: "jobs",
  sections: {
    hero: { eyebrow: "Simplon Mauritanie", title: "Nos offres et opportunités" },
    empty: {
      title: "Aucune offre disponible",
      description: "Il n'y a actuellement aucune offre d'emploi active.",
    },
  },
};

describe("JobsPage", () => {
  it("affiche le bandeau du back-office et une carte par offre", async () => {
    await renderWithRouter(
      <JobsPage page={page} offers={[makeOffer(), makeOffer({ id: "o-2", slug: "stage" })]} />,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Nos offres et opportunités" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Simplon Mauritanie")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.queryByText("Aucune offre disponible")).not.toBeInTheDocument();
  });

  it("affiche le message du back-office quand aucune offre n'est publiée", async () => {
    await renderWithRouter(<JobsPage page={page} offers={[]} />);
    expect(screen.getByText("Aucune offre disponible")).toBeInTheDocument();
    expect(
      screen.getByText("Il n'y a actuellement aucune offre d'emploi active."),
    ).toBeInTheDocument();
    // Sans offre, on peut toujours envoyer une candidature spontanée.
    expect(screen.getByRole("link", { name: /Envoyer une candidature spontanée/ })).toHaveAttribute(
      "href",
      "/la-fabrique/candidature-spontanee",
    );
    // Pas de bloc « Parlons de votre projet » (maquette).
    expect(screen.queryByText(/Parlons de votre projet/)).not.toBeInTheDocument();
  });

  it("garde un titre et un message de repli sans contenu du back-office", async () => {
    await renderWithRouter(<JobsPage page={null} offers={[]} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Nos offres et opportunités" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Aucune offre disponible")).toBeInTheDocument();
  });
});

describe("JobDetailPage", () => {
  it("affiche le bandeau rouge : type de contrat, titre, résumé, infos clés et retour aux offres", async () => {
    await renderWithRouter(
      <JobDetailPage offer={makeOffer({ duration: "12 mois", contractType: "cdd" } as never)} />,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Formateur·rice web" }),
    ).toBeInTheDocument();
    expect(screen.getByText("CDD")).toBeInTheDocument();
    expect(screen.getByText("Animer une promotion de développeur·ses web.")).toBeInTheDocument();
    expect(screen.getByText("12 mois")).toBeInTheDocument();
    expect(screen.getByText(/Candidatures jusqu’au/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Toutes les offres/ })).toHaveAttribute(
      "href",
      "/la-fabrique/offres",
    );
    expect(screen.getByRole("heading", { name: "Postuler" })).toBeInTheDocument();
  });
});
