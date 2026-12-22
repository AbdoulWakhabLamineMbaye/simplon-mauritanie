import { describe, expect, it } from "vitest";

import {
  isAllowedPreviewOrigin,
  isSectionPreviewMessage,
  SECTION_PREVIEW_MESSAGE,
} from "@/lib/preview";

describe("message d'aperçu de section", () => {
  it("accepte un message complet envoyé par l'éditeur du back-office", () => {
    expect(
      isSectionPreviewMessage({
        type: SECTION_PREVIEW_MESSAGE,
        page: "home",
        section: "hero",
        content: { title: "Bienvenue", ctaLabel: "Candidater" },
      }),
    ).toBe(true);
  });

  it("refuse les messages incomplets ou d'une autre forme", () => {
    expect(isSectionPreviewMessage(null)).toBe(false);
    expect(isSectionPreviewMessage("smr-section-preview")).toBe(false);
    expect(
      isSectionPreviewMessage({ type: "autre", page: "home", section: "hero", content: {} }),
    ).toBe(false);
    expect(
      isSectionPreviewMessage({
        type: SECTION_PREVIEW_MESSAGE,
        page: "",
        section: "hero",
        content: {},
      }),
    ).toBe(false);
    expect(
      isSectionPreviewMessage({ type: SECTION_PREVIEW_MESSAGE, page: "home", section: "hero" }),
    ).toBe(false);
    expect(
      isSectionPreviewMessage({
        type: SECTION_PREVIEW_MESSAGE,
        page: "home",
        section: "hero",
        content: ["pas", "un", "objet"],
      }),
    ).toBe(false);
  });
});

describe("origine autorisée pour l'aperçu", () => {
  it("n'accepte que le back-office configuré quand il est renseigné", () => {
    expect(isAllowedPreviewOrigin("https://admin.simplon.co", "https://admin.simplon.co/")).toBe(
      true,
    );
    expect(isAllowedPreviewOrigin("http://localhost:5174", "https://admin.simplon.co")).toBe(false);
    expect(isAllowedPreviewOrigin("https://evil.example", "https://admin.simplon.co")).toBe(false);
  });

  it("accepte le port de développement du back-office quand rien n'est configuré", () => {
    expect(isAllowedPreviewOrigin("http://localhost:5174", undefined)).toBe(true);
    expect(isAllowedPreviewOrigin("http://127.0.0.1:5174", "")).toBe(true);
    expect(isAllowedPreviewOrigin("https://evil.example", undefined)).toBe(false);
  });
});
