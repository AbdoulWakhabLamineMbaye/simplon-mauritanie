import { describe, expect, it } from "vitest";

import { categorySlug, findCategory, slugify } from "@/lib/categories";

const categories = [
  { name: "Acculturation", slug: "inclusion-numerique" },
  { name: "Suite de parcours", slug: "cybersecurite-et-reseaux" },
  { name: "Renforcement de capacités", slug: "design-et-marketing-digital" },
];

describe("adresses des catégories de formations", () => {
  it("tire le slug du nom actuel, sans accents", () => {
    expect(slugify("Renforcement de capacités")).toBe("renforcement-de-capacites");
    expect(categorySlug(categories[1]!)).toBe("suite-de-parcours");
  });

  it("retrouve une catégorie par son nouveau slug ou par l'ancien", () => {
    expect(findCategory(categories, "acculturation")?.name).toBe("Acculturation");
    expect(findCategory(categories, "inclusion-numerique")?.name).toBe("Acculturation");
    expect(findCategory(categories, "inconnue")).toBeUndefined();
    expect(findCategory(categories, undefined)).toBeUndefined();
  });
});
