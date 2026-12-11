import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FaqPage } from "@/features/faq/FaqPage";
import { FaqSection } from "@/features/faq/sections";
import type { Faq } from "@/lib/api/types";

import { renderWithRouter } from "./render";

const faq = (index: number, scope = "general") =>
  ({
    id: `f-${index}`,
    question: `Question ${index + 1} ?`,
    answer: `Réponse ${index + 1}.`,
    scope,
    displayOrder: index,
  }) as unknown as Faq;

const heading = {
  eyebrow: "Pas affiché",
  title: "Besoin d'aide ? On vous répond !",
  description: "Trouvez rapidement les réponses à vos questions.",
};

describe("FaqSection", () => {
  it("affiche le titre centré et le texte, sans le sur-titre", async () => {
    await renderWithRouter(<FaqSection heading={heading} faqs={[faq(0)]} />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Besoin d'aide ? On vous répond !" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Trouvez rapidement les réponses à vos questions."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Pas affiché")).not.toBeInTheDocument();
  });

  it("répartit les questions sur deux colonnes, dans l'ordre, la première ouverte", async () => {
    const { container } = await renderWithRouter(
      <FaqSection heading={heading} faqs={Array.from({ length: 9 }, (_, i) => faq(i))} />,
    );
    const columns = container.querySelectorAll("[data-orientation] > div.space-y-4");
    expect(columns).toHaveLength(2);
    // Cinq questions à gauche, quatre à droite : on lit la première colonne de haut en bas.
    expect(columns[0]!.querySelectorAll("h3")).toHaveLength(5);
    expect(columns[1]!.querySelectorAll("h3")[0]).toHaveTextContent("Question 6 ?");
    expect(screen.getByRole("button", { name: "Question 1 ?" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByText("Réponse 1.")).toBeVisible();
  });

  it("n'ouvre qu'une réponse à la fois, d'une colonne à l'autre", async () => {
    await renderWithRouter(
      <FaqSection heading={heading} faqs={Array.from({ length: 4 }, (_, i) => faq(i))} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Question 4 ?" }));
    expect(screen.getByRole("button", { name: "Question 4 ?" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("button", { name: "Question 1 ?" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("place les questions générales d'abord, puis celles de chaque rubrique", async () => {
    await renderWithRouter(
      <FaqSection heading={heading} faqs={[faq(0, "solutions"), faq(1, "general")]} />,
    );
    const questions = screen.getAllByRole("button").map((button) => button.textContent);
    expect(questions).toEqual(["Question 2 ?", "Question 1 ?"]);
  });

  it("annonce qu'aucune question n'est publiée", async () => {
    await renderWithRouter(<FaqSection heading={undefined} faqs={[]} />);
    expect(screen.getByRole("heading", { name: "Questions fréquentes" })).toBeInTheDocument();
    expect(screen.getByText("Aucune question publiée pour le moment")).toBeInTheDocument();
  });
});

describe("FaqPage", () => {
  it("assemble la bannière inclinée et les questions, sans le bloc « Parlons de votre projet »", async () => {
    await renderWithRouter(
      <FaqPage
        page={{
          page: "faq",
          sections: {
            hero: { eyebrow: "Simplon Mauritanie", title: "FAQ ?" },
            questions: heading,
          },
        }}
        faqs={[faq(0)]}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "FAQ ?" })).toBeInTheDocument();
    expect(screen.getByText("Simplon Mauritanie", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Question 1 ?" })).toBeInTheDocument();
    expect(screen.queryByText("Parlons de votre projet")).not.toBeInTheDocument();
  });

  it("garde un titre par défaut quand la page n'est pas publiée", async () => {
    await renderWithRouter(<FaqPage page={null} faqs={[]} />);
    expect(screen.getByRole("heading", { level: 1, name: "FAQ" })).toBeInTheDocument();
  });
});
