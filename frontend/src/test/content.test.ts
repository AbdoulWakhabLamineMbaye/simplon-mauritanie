import { describe, expect, it } from "vitest";

import { filled, paragraphs, sectionOf, settle } from "@/lib/content";
import { DEFAULT_SETTINGS, toSiteSettings } from "@/lib/site-settings";

describe("lecture des contenus", () => {
  it("découpe un texte en paragraphes séparés par une ligne vide", () => {
    expect(paragraphs("Premier.\n\nDeuxième\nsur deux lignes.\n\n\n")).toEqual([
      "Premier.",
      "Deuxième\nsur deux lignes.",
    ]);
    expect(paragraphs(undefined)).toEqual([]);
  });

  it("considère une chaîne vide ou blanche comme non renseignée", () => {
    expect(filled("Bonjour")).toBe(true);
    expect(filled("   ")).toBe(false);
    expect(filled(undefined)).toBe(false);
  });

  it("renvoie la valeur de repli quand un chargement échoue", async () => {
    await expect(settle(Promise.reject(new Error("API injoignable")), [])).resolves.toEqual([]);
    await expect(settle(Promise.resolve([1]), [])).resolves.toEqual([1]);
  });

  it("ne renvoie que les sections publiées d'une page", () => {
    const page = { page: "home", sections: { hero: { title: "Bienvenue" } } };
    expect(sectionOf(page, "hero")).toEqual({ title: "Bienvenue" });
    expect(sectionOf(page, "about")).toBeUndefined();
    expect(sectionOf(null, "hero")).toBeUndefined();
  });
});

describe("paramètres du site", () => {
  it("garde les valeurs de repli quand l'API ne répond pas", () => {
    expect(toSiteSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it("applique les champs renseignés dans le back-office, et garde le repli des champs vides", () => {
    const settings = toSiteSettings({
      page: "global",
      sections: {
        footer: {
          address: "Tevragh Zeina, Nouakchott",
          email: "",
          socials: [{ network: "facebook", url: "https://facebook.com/x" }],
        },
        cookies: { version: "2026-11" },
      },
    });
    expect(settings.footer.address).toBe("Tevragh Zeina, Nouakchott");
    expect(settings.footer.copyright).toBe(DEFAULT_SETTINGS.footer.copyright);
    expect(settings.footer.socials).toHaveLength(1);
    expect(settings.cookies.version).toBe("2026-11");
    expect(settings.cookies.acceptLabel).toBe(DEFAULT_SETTINGS.cookies.acceptLabel);
  });
});
