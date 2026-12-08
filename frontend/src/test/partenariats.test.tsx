import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { parseEngagement } from "@/features/partnerships/engagement";
import { PartnershipRequestPage } from "@/features/partnerships/PartnershipRequestPage";
import { PartnershipsPage } from "@/features/partnerships/PartnershipsPage";
import { EngagementCards, NetworkSection, PartnersSection } from "@/features/partnerships/sections";
import type { Partner } from "@/lib/api/types";

import { renderWithRouter } from "./render";

function makePartner(overrides: Partial<Partner> = {}): Partner {
  return {
    id: "p-1",
    name: "Kaï",
    logoUrl: "/uploads/kai.png",
    websiteUrl: null,
    category: "recruiter",
    description: "",
    isFeatured: false,
    displayOrder: 0,
    status: "published",
    publishedAt: "2026-11-01T00:00:00.000Z",
    ...overrides,
  } as unknown as Partner;
}

const network = {
  eyebrow: "Partenariats & impact",
  title: "Rejoignez notre réseau d'entreprises",
  description: "Ensemble, agissons pour un numérique inclusif.",
  imageUrl: "/uploads/grande.jpg",
  image2Url: "/uploads/petite-1.jpg",
  image3Url: "",
  cards: [
    { icon: "graduation-cap", title: "Formation", text: "Participez à la formation." },
    { icon: "user-check", title: "Recrutement", text: "Accédez à nos talents." },
  ],
  ctaLabel: "Nous rejoindre",
  ctaUrl: "/partenariats/demande",
};

describe("parseEngagement", () => {
  it("accepte les engagements connus et ignore le reste", () => {
    expect(parseEngagement("funding")).toBe("funding");
    expect(parseEngagement("fabrique")).toBe("fabrique");
    expect(parseEngagement("inconnu")).toBeUndefined();
    expect(parseEngagement(undefined)).toBeUndefined();
  });
});

describe("NetworkSection", () => {
  it("affiche l'en-tête, les trois images, le bouton et une carte à la fois avec des points", async () => {
    const { container } = await renderWithRouter(<NetworkSection network={network} />);
    expect(
      screen.getByRole("heading", { name: "Rejoignez notre réseau d'entreprises" }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll("img")).toHaveLength(2);
    // La troisième image n'est pas saisie : un aplat la remplace, la mise en page reste la même.
    expect(container.querySelectorAll("div[role=img]")).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Nous rejoindre/ })).toHaveAttribute(
      "href",
      "/partenariats/demande",
    );
    expect(screen.getAllByRole("article")).toHaveLength(2);
    const dots = screen.getAllByRole("button", { name: /Afficher la carte/ });
    expect(dots).toHaveLength(2);
    expect(dots[0]).toHaveAttribute("aria-current", "true");
  });

  it("n'affiche ni points ni bouton avec une seule carte et sans lien", async () => {
    await renderWithRouter(
      <NetworkSection network={{ ...network, cards: network.cards.slice(0, 1), ctaUrl: "" }} />,
    );
    expect(screen.queryByRole("button", { name: /Afficher la carte/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Nous rejoindre/ })).not.toBeInTheDocument();
  });
});

describe("EngagementCards", () => {
  it("affiche une carte par engagement, avec « Faire une demande » vers la demande présélectionnée", async () => {
    await renderWithRouter(
      <EngagementCards
        engagement="funding"
        content={{
          eyebrow: "Engagement solidaire",
          title: "Agissez concrètement pour un numérique inclusif",
          cards: [
            { icon: "lightbulb", title: "Financer une formation", text: "Soutien direct." },
            { icon: "heart-handshake", title: "Soutenir un programme durable" },
          ],
        }}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    const link = screen.getByRole("link", { name: /Faire une demande : Financer une formation/ });
    expect(link).toHaveAttribute("href", "/partenariats/demande?engagement=funding");
  });

  it("n'affiche rien sans carte", async () => {
    const { container } = await renderWithRouter(
      <EngagementCards engagement="fabrique" content={{ title: "Fabriques", cards: [] }} />,
    );
    expect(container.querySelector("section")).toBeNull();
  });
});

describe("PartnersSection", () => {
  const partners = [
    makePartner(),
    makePartner({ id: "p-2", name: "CMS", websiteUrl: "https://cms.example", logoUrl: null }),
    makePartner({ id: "p-3", name: "Sonatel Academy", category: "pedagogical" }),
  ];

  it("affiche un bloc par famille du back-office, avec les logos de sa catégorie", async () => {
    await renderWithRouter(
      <PartnersSection
        partners={partners}
        content={{
          eyebrow: "Notre réseau de partenaires",
          title: "Former. Insérer. Collaborer. Impacter.",
          groups: [
            { category: "recruiter", title: "Ils recrutent nos talents", text: "Des entreprises…" },
            { category: "pedagogical", title: "Ils co-construisent nos parcours" },
            { category: "social_impact", title: "Ils soutiennent nos programmes" },
          ],
        }}
      />,
    );
    const recruiters = screen.getByRole("heading", { name: "Ils recrutent nos talents" });
    const block = recruiters.closest("div.grid") as HTMLElement;
    expect(within(block).getByRole("img", { name: "Kaï" })).toBeInTheDocument();
    // Sans logo, le nom s'affiche, en lien vers le site du partenaire.
    expect(within(block).getByRole("link", { name: "CMS" })).toHaveAttribute(
      "href",
      "https://cms.example",
    );
    expect(within(block).queryByText("Sonatel Academy")).not.toBeInTheDocument();
    // Une famille sans partenaire garde son titre et son texte.
    expect(screen.getByRole("heading", { name: "Ils soutiennent nos programmes" })).toBeVisible();
  });

  it("sans familles saisies, regroupe les partenaires par catégorie", async () => {
    await renderWithRouter(
      <PartnersSection partners={partners} content={{ title: "Nos partenaires" }} />,
    );
    expect(screen.getByRole("heading", { name: "Partenaires recruteurs" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Partenaires pédagogiques" })).toBeInTheDocument();
  });
});

describe("PartnershipsPage", () => {
  it("assemble le bandeau et les sections, sans formulaire ni bloc « Parlons de votre projet »", async () => {
    await renderWithRouter(
      <PartnershipsPage
        data={{
          page: {
            page: "partnerships",
            sections: {
              hero: { eyebrow: "Simplon Mauritanie", title: "Partenariats" },
              network,
              fabriques: {
                title: "Implantez une fabrique numérique à votre image",
                cards: [{ title: "Créer une fabrique avec Simplon" }],
              },
            },
          },
          partners: [],
          faqs: [],
        }}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Partenariats" })).toBeInTheDocument();
    expect(screen.getByText("Simplon Mauritanie")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Faire une demande/ })).toHaveAttribute(
      "href",
      "/partenariats/demande?engagement=fabrique",
    );
    expect(screen.queryByRole("button", { name: /Continuer|Envoyer/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/Parlons de votre projet/)).not.toBeInTheDocument();
  });
});

describe("PartnershipRequestPage", () => {
  it("affiche le panneau du back-office et présélectionne l'engagement suivi", async () => {
    await renderWithRouter(
      <PartnershipRequestPage
        engagement="fabrique"
        page={{
          page: "partnerships",
          sections: {
            form: {
              eyebrow: "Partenariats",
              title: "Devenir partenaire",
              steps: [{ title: "Votre engagement" }],
              successMessage: "Merci !",
            },
          },
        }}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Devenir partenaire" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Créer une fabrique/ })).toBeChecked();
  });

  it("ne présélectionne rien sans engagement, avec un panneau de repli", async () => {
    await renderWithRouter(<PartnershipRequestPage page={null} />);
    expect(screen.getByText("Vos coordonnées")).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    expect(radios.every((radio) => !(radio as HTMLInputElement).checked)).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: /Financer des programmes/ }));
    expect(screen.getByRole("radio", { name: /Financer des programmes/ })).toBeChecked();
  });
});

describe("PartnershipForm (maquette)", () => {
  it("adapte le titre, la phrase et la dernière étape à l'engagement choisi", async () => {
    await renderWithRouter(<PartnershipRequestPage page={null} />);
    expect(screen.getByRole("heading", { name: "Devenir partenaire" })).toBeInTheDocument();
    expect(screen.getByText("Comment souhaitez-vous vous engager ?")).toBeInTheDocument();
    expect(
      within(screen.getByRole("list", { name: "Étapes du formulaire" })).getByText("Projet"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Créer une fabrique/ }));
    expect(screen.getByRole("heading", { name: "Création de Fabrique" })).toBeInTheDocument();
    expect(
      screen.getByText("Développez votre propre écosystème de formation avec l’expertise Simplon."),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("list", { name: "Étapes du formulaire" })).getByText("Fabrique"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Recruter un talent Simplonien/ }));
    expect(screen.getByRole("heading", { name: "Recrutement de talents" })).toBeInTheDocument();
    expect(
      within(screen.getByRole("list", { name: "Étapes du formulaire" })).getByText("Recrutement"),
    ).toBeInTheDocument();
  });
});

describe("PartnersSection › diaporama", () => {
  const groups = [{ category: "recruiter" as const, title: "Ils recrutent nos talents" }];
  const recruiters = Array.from({ length: 8 }, (_, index) =>
    makePartner({ id: `r-${index}`, name: `Recruteur ${index + 1}`, logoUrl: null }),
  );

  it("affiche les logos d'une famille par diapositives de quatre, sans points", async () => {
    await renderWithRouter(
      <PartnersSection partners={recruiters} content={{ title: "Nos partenaires", groups }} />,
    );
    const slides = screen.getAllByRole("group");
    expect(slides).toHaveLength(2);
    expect(within(slides[0]!).getAllByRole("listitem")).toHaveLength(4);
    expect(within(slides[1]!).getByText("Recruteur 8")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Afficher les logos/ })).not.toBeInTheDocument();
  });
});

describe("Retours de review", () => {
  it("sans familles saisies, garde l'ordre fixe des catégories, quel que soit l'ordre de l'API", async () => {
    await renderWithRouter(
      <PartnersSection
        content={{ title: "Nos partenaires" }}
        partners={[
          makePartner({ id: "a", name: "Institut", category: "institutional" }),
          makePartner({ id: "b", name: "École", category: "pedagogical" }),
          makePartner({ id: "c", name: "Entreprise", category: "recruiter" }),
        ]}
      />,
    );
    const titles = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual([
      "Partenaires recruteurs",
      "Partenaires pédagogiques",
      "Partenaires institutionnels",
    ]);
  });

  it("donne aux points des cartes une zone cliquable d'au moins 24 px", async () => {
    await renderWithRouter(<NetworkSection network={network} />);
    for (const dot of screen.getAllByRole("button", { name: /Afficher la carte/ })) {
      expect(dot).toHaveClass("min-h-6", "min-w-6");
    }
  });
});
