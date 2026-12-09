import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SectionHeading } from "@/components/shared/SectionHeading";
import { SolutionsPage } from "@/features/solutions/SolutionsPage";
import { ShowcasePhoto } from "@/features/solutions/sections/ShowcasePhoto";
import {
  ActionBanner,
  AgencySection,
  DomainsFaq,
  SimpliaSection,
} from "@/features/solutions/sections";
import type { Faq } from "@/lib/api/types";

import { renderWithRouter } from "./render";

const faq = (index: number, scope = "solutions") =>
  ({
    id: `f-${index}`,
    question: `Question ${index + 1} ?`,
    answer: `Réponse ${index + 1}.`,
    scope,
    displayOrder: index,
  }) as unknown as Faq;

const agency = {
  eyebrow: "Simplon Solutions",
  title: "Des solutions numériques qui garantissent l'atteinte de vos objectifs.",
  description: "Agence IT et marketing digital.",
  imageUrl: "/uploads/photo.jpg",
  logoUrl: "/uploads/simplon-solutions.png",
  logoCaption: "Agence IT & marketing digital de Simplon",
  items: [{ title: "Développement web" }, { title: "UX/UI design" }, { title: "" }],
  ctaLabel: "Voir nos réalisations",
  ctaUrl: "https://www.simplonsolution.com/",
};

describe("AgencySection", () => {
  it("affiche le texte, la liste cochée, le logo et sa légende", async () => {
    await renderWithRouter(<AgencySection agency={agency} />);
    expect(screen.getByRole("heading", { name: agency.title })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("img", { name: "Simplon Solutions" })).toHaveAttribute(
      "src",
      "/uploads/simplon-solutions.png",
    );
    expect(screen.getByText("Agence IT & marketing digital de Simplon")).toBeInTheDocument();
  });

  it("ouvre « Voir nos réalisations » sur le site de Simplon Solutions, dans un nouvel onglet", async () => {
    await renderWithRouter(<AgencySection agency={agency} />);
    const link = screen.getByRole("link", { name: /Voir nos réalisations/ });
    expect(link).toHaveAttribute("href", "https://www.simplonsolution.com/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });
});

describe("SimpliaSection", () => {
  it("affiche Simpl'IA, son bouton vers simplia.africa et les cartes", async () => {
    await renderWithRouter(
      <SimpliaSection
        simplia={{
          eyebrow: "Simpl'IA",
          title: "Mettez l'IA au service de vos équipes.",
          logoUrl: "/uploads/simplia.png",
          linkLabel: "Découvrir Simpl'IA",
          linkUrl: "https://simplia.africa/",
          cards: [
            { icon: "graduation-cap", title: "Formations IA", text: "Les outils d'IA." },
            { icon: "target", title: "Audit & conseil" },
          ],
        }}
      />,
    );
    expect(screen.getByRole("link", { name: /Découvrir Simpl'IA/ })).toHaveAttribute(
      "target",
      "_blank",
    );
    expect(screen.getByRole("img", { name: "Simpl'IA" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Formations IA" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});

describe("DomainsFaq", () => {
  const heading = { title: "Nos domaines de formation" };
  const faqs = [...Array.from({ length: 7 }, (_, index) => faq(index)), faq(9, "general")];

  it("affiche cinq questions « Nos solutions » par page, avec la pagination", async () => {
    await renderWithRouter(<DomainsFaq heading={heading} faqs={faqs} />);
    expect(screen.getAllByRole("button", { name: /^Question \d/ })).toHaveLength(5);
    expect(screen.getByText("Page 1 sur 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Questions précédentes" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );

    const next = screen.getByRole("button", { name: "Questions suivantes" });
    next.focus();
    fireEvent.click(next);
    // Le changement de page est annoncé, et le bouton garde le focus en bout de liste.
    expect(screen.getByRole("status")).toHaveTextContent("Page 2 sur 2");
    expect(next).toHaveFocus();
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("Page 2 sur 2")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Question \d/ })).toHaveLength(2);
    // La question d'une autre rubrique n'apparaît pas.
    expect(screen.queryByText("Question 10 ?")).not.toBeInTheDocument();
  });

  it("ouvre une seule réponse à la fois", async () => {
    await renderWithRouter(<DomainsFaq heading={heading} faqs={faqs} />);
    fireEvent.click(screen.getByRole("button", { name: "Question 1 ?" }));
    expect(screen.getByText("Réponse 1.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Question 2 ?" }));
    expect(screen.getByText("Réponse 2.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Question 1 ?" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("n'affiche ni pagination avec cinq questions ou moins, ni la section sans question", async () => {
    const { rerender } = await renderWithRouter(
      <DomainsFaq heading={heading} faqs={faqs.slice(0, 3)} />,
    );
    expect(screen.queryByRole("navigation", { name: "Pages des questions" })).toBeNull();
    rerender(<DomainsFaq heading={heading} faqs={[]} />);
    expect(screen.queryByText("Nos domaines de formation")).not.toBeInTheDocument();
  });
});

describe("ActionBanner", () => {
  it("affiche le titre, le texte et le bouton vers le contact", async () => {
    await renderWithRouter(
      <ActionBanner
        action={{
          title: "Passons à l'action",
          description: "Discutons de vos enjeux numériques.",
          ctaLabel: "Contactez notre équipe",
          ctaUrl: "/contact",
        }}
      />,
    );
    expect(screen.getByRole("heading", { name: "Passons à l'action" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Contactez notre équipe/ })).toHaveAttribute(
      "href",
      "/contact",
    );
  });
});

describe("SolutionsPage", () => {
  it("assemble le bandeau et les sections, sans le bloc « Parlons de votre projet »", async () => {
    await renderWithRouter(
      <SolutionsPage
        data={{
          page: {
            page: "solutions",
            sections: {
              hero: { eyebrow: "Simplon Mauritanie", title: "Nos solutions" },
              services: agency,
              faq: { title: "Nos domaines de formation" },
              action: { title: "Passons à l'action" },
            },
          },
          faqs: [faq(0)],
        }}
      />,
    );
    const main = screen.getByRole("main");
    expect(within(main).getByRole("heading", { level: 1, name: "Nos solutions" })).toBeVisible();
    expect(within(main).getByText("Simplon Mauritanie")).toBeInTheDocument();
    expect(within(main).getByRole("heading", { name: "Nos domaines de formation" })).toBeVisible();
    expect(within(main).getByRole("heading", { name: "Passons à l'action" })).toBeVisible();
    expect(screen.queryByText(/Parlons de votre projet/)).not.toBeInTheDocument();
  });
});

describe("AgencySection › info-bulles", () => {
  it("décrit un service par son texte, dans une info-bulle liée au titre", async () => {
    await renderWithRouter(
      <AgencySection
        agency={{
          ...agency,
          items: [
            { title: "Bootcamps", text: "Formation intensive et pratique de courte durée." },
            { title: "UX/UI design" },
          ],
        }}
      />,
    );
    const service = screen.getByText("Bootcamps");
    expect(service).toHaveAttribute("tabindex", "0");
    expect(service).toHaveAccessibleDescription("Formation intensive et pratique de courte durée.");
    // Un service sans texte n'a ni info-bulle ni focus.
    expect(screen.getAllByRole("tooltip", { hidden: true })).toHaveLength(1);
    expect(screen.getByText("UX/UI design")).not.toHaveAttribute("tabindex");
  });
});

describe("ShowcasePhoto", () => {
  it("affiche la photo et la vignette avec le logo et sa légende", async () => {
    const { container } = await renderWithRouter(
      <ShowcasePhoto
        imageUrl="/uploads/photo.jpg"
        logoUrl="/uploads/logo.png"
        logoAlt="Simpl'IA"
        caption="De l'IA simplement"
      />,
    );
    expect(container.querySelector("img[src='/uploads/photo.jpg']")).not.toBeNull();
    expect(screen.getByRole("img", { name: "Simpl'IA" })).toHaveAttribute(
      "src",
      "/uploads/logo.png",
    );
    expect(screen.getByText("De l'IA simplement")).toBeInTheDocument();
  });

  it("n'affiche pas de vignette sans logo ni légende, et un aplat sans photo", async () => {
    const { container } = await renderWithRouter(<ShowcasePhoto logoAlt="Simpl'IA" />);
    expect(screen.queryByRole("img", { name: "Simpl'IA" })).not.toBeInTheDocument();
    expect(container.querySelector("div[role=img]")).not.toBeNull();
  });
});

describe("SectionHeading › titleClassName", () => {
  it("ajuste la taille du titre « display » sans changer le reste", async () => {
    await renderWithRouter(
      <SectionHeading
        heading={{ eyebrow: "Simpl'IA", title: "De l'IA simplement" }}
        variant="display"
        titleClassName="lg:text-[2.75rem]"
      />,
    );
    const title = screen.getByRole("heading", { name: "De l'IA simplement" });
    expect(title).toHaveClass("lg:text-[2.75rem]");
    expect(title).not.toHaveClass("lg:text-6xl");
    expect(screen.getByText("Simpl'IA")).toBeInTheDocument();
  });
});

describe("Sections sans contenu", () => {
  it("n'affichent rien sans titre", async () => {
    const { container } = await renderWithRouter(
      <>
        <AgencySection agency={{ ...agency, title: "" }} />
        <SimpliaSection simplia={undefined} />
        <ActionBanner action={{ title: "" }} />
      </>,
    );
    expect(container.querySelector("section")).toBeNull();
  });

  it("garde le titre par défaut du bandeau sans contenu du back-office", async () => {
    await renderWithRouter(<SolutionsPage data={{ page: null, faqs: [] }} />);
    expect(screen.getByRole("heading", { level: 1, name: "Nos solutions" })).toBeInTheDocument();
  });
});

describe("AgencySection › info-bulles au clavier", () => {
  it("masque l'info-bulle avec Échap, puis la remontre au survol suivant", async () => {
    await renderWithRouter(
      <AgencySection
        agency={{ ...agency, items: [{ title: "Bootcamps", text: "Formation intensive." }] }}
      />,
    );
    const service = screen.getByText("Bootcamps");
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    service.focus();
    fireEvent.keyDown(service, { key: "Escape" });
    expect(tooltip).not.toBeVisible();
    // L'info-bulle reste liée au service pour les lecteurs d'écran.
    expect(service).toHaveAttribute("aria-describedby", tooltip.id);
    fireEvent.mouseEnter(service.closest("li")!);
    expect(tooltip).toBeVisible();
  });

  it("masque aussi l'info-bulle ouverte au survol, sans focus sur le service", async () => {
    await renderWithRouter(
      <AgencySection
        agency={{ ...agency, items: [{ title: "Bootcamps", text: "Formation intensive." }] }}
      />,
    );
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    fireEvent.mouseEnter(screen.getByText("Bootcamps").closest("li")!);
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(tooltip).not.toBeVisible();
  });

  it("n'affiche plus de curseur « main » : un clic ne fait rien", async () => {
    await renderWithRouter(<AgencySection agency={agency} />);
    expect(screen.getByText("Développement web").closest("li")).not.toHaveClass("cursor-pointer");
  });
});

describe("DomainsFaq › page précédente", () => {
  it("revient à la page 1 et l'annonce", async () => {
    await renderWithRouter(
      <DomainsFaq
        heading={{ title: "Nos domaines de formation" }}
        faqs={Array.from({ length: 7 }, (_, index) => faq(index))}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Questions suivantes" }));
    fireEvent.click(screen.getByRole("button", { name: "Questions précédentes" }));
    expect(screen.getByRole("status")).toHaveTextContent("Page 1 sur 2");
    expect(screen.getByText("Question 1 ?")).toBeInTheDocument();
  });
});
