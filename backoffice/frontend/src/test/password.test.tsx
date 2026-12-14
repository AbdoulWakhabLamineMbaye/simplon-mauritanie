import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PasswordStrength } from "@/components/forms/PasswordStrength";
import { isValidPassword, passwordCriteria } from "@/lib/password";

describe("critères du mot de passe", () => {
  it("n'allume aucun critère à vide", () => {
    expect(passwordCriteria("").map((criterion) => criterion.met)).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(isValidPassword("")).toBe(false);
  });

  it("allume chaque critère dès qu'il est rempli, indépendamment des autres", () => {
    const ids = (password: string) =>
      passwordCriteria(password)
        .filter((criterion) => criterion.met)
        .map((criterion) => criterion.id);

    expect(ids("abcdefgh")).toEqual(["length"]);
    expect(ids("Abcdefgh")).toEqual(["length", "uppercase"]);
    expect(ids("Abcdefg1")).toEqual(["length", "uppercase", "digit"]);
    expect(ids("Abcdef1@")).toEqual(["length", "uppercase", "digit", "special"]);
    expect(isValidPassword("Abcdef1@")).toBe(true);
  });

  it("éteint la longueur au-delà de 128 caractères, même si les autres critères sont remplis", () => {
    const password = "A1@".repeat(43);
    expect(password).toHaveLength(129);
    expect(passwordCriteria(password).find((criterion) => criterion.id === "length")?.met).toBe(
      false,
    );
    expect(isValidPassword(password)).toBe(false);
  });
});

describe("indicateur de robustesse", () => {
  it("montre les critères remplis et non remplis pendant la saisie", () => {
    const { container, rerender } = render(<PasswordStrength password="Abc1" />);

    expect(screen.getByText("2/4 critères")).toBeInTheDocument();
    // Le statut (« rempli/non rempli ») est en texte visuellement caché, accolé au libellé.
    expect(container.textContent).toContain("Critère non rempli : 8 à 128 caractères");
    expect(container.textContent).toContain("Critère rempli : Une majuscule");
    expect(container.textContent).toContain("Critère rempli : Un chiffre");
    expect(container.textContent).toContain("Critère non rempli : Un caractère spécial");

    rerender(<PasswordStrength password="Abcdef1@" />);
    expect(screen.getByText("4/4 critères")).toBeInTheDocument();
    expect(container.textContent).toContain("Critère rempli : 8 à 128 caractères");
  });
});
