import { describe, expect, it } from "vitest";

import { applyFilterChange, readChoice, readFlag, readPage, readText } from "@/lib/filters";

describe("filtres d'adresse", () => {
  it("lit un texte non vide et ignore les autres valeurs", () => {
    expect(readText("contact")).toBe("contact");
    expect(readText("  contact ")).toBe("  contact ");
    expect(readText("   ")).toBeUndefined();
    expect(readText(3)).toBeUndefined();
    expect(readText(undefined)).toBeUndefined();
  });

  it("n'accepte qu'une valeur de la liste fermée", () => {
    const choices = ["draft", "published"] as const;

    expect(readChoice("draft", choices)).toBe("draft");
    expect(readChoice("archived", choices)).toBeUndefined();
    expect(readChoice(undefined, choices)).toBeUndefined();
  });

  it("lit une case cochée depuis l'adresse", () => {
    expect(readFlag(true)).toBe(true);
    expect(readFlag("true")).toBe(true);
    expect(readFlag("false")).toBeUndefined();
    expect(readFlag(undefined)).toBeUndefined();
  });

  it("garde la page à partir de la deuxième", () => {
    expect(readPage("3")).toBe(3);
    expect(readPage(2)).toBe(2);
    expect(readPage("1")).toBeUndefined();
    expect(readPage("0")).toBeUndefined();
    expect(readPage("2.5")).toBeUndefined();
    expect(readPage("abc")).toBeUndefined();
  });

  it("change un filtre en revenant à la première page", () => {
    expect(applyFilterChange({ search: "a", page: 4 }, { search: "b" })).toEqual({
      search: "b",
      page: undefined,
    });
  });

  it("conserve la page demandée par la pagination", () => {
    expect(applyFilterChange({ search: "a", page: 2 }, { page: 3 })).toEqual({
      search: "a",
      page: 3,
    });
  });
});
