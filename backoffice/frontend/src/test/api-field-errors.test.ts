import { describe, expect, it } from "vitest";

import { ApiError, apiFieldErrors, withoutFieldErrors } from "@/lib/api/client";

describe("apiFieldErrors", () => {
  it("transforme les erreurs structurées en messages par champ", () => {
    const error = new ApiError("Données invalides", 400, "INVALID_INPUT", [
      { field: "email", message: "Adresse invalide" },
      { field: "email", message: "Autre raison" },
      { field: "steps.0.label", message: "Libellé requis" },
    ]);

    expect(apiFieldErrors(error)).toEqual({
      email: "Adresse invalide",
      "steps.0.label": "Libellé requis",
    });
    expect(apiFieldErrors(new Error("boom"))).toEqual({});
  });

  it("retire le préfixe des champs quand l'API enveloppe les données dans un objet (sections)", () => {
    const error = new ApiError("Données invalides", 400, "INVALID_INPUT", [
      { field: "content.title", message: "Titre trop court" },
      { field: "content.items.0.text", message: "Texte requis" },
      { field: "content.title", message: "Autre raison" },
    ]);

    expect(apiFieldErrors(error, "content.")).toEqual({
      title: "Titre trop court",
      "items.0.text": "Texte requis",
    });
    expect(apiFieldErrors(error)).toEqual({
      "content.title": "Titre trop court",
      "content.items.0.text": "Texte requis",
    });
  });

  it("retire un champ modifié et ses sous-champs", () => {
    expect(
      withoutFieldErrors(
        {
          email: "Adresse invalide",
          "steps.0.label": "Libellé requis",
          "steps.1.label": "Autre libellé",
          title: "Titre trop court",
        },
        "steps",
      ),
    ).toEqual({
      email: "Adresse invalide",
      title: "Titre trop court",
    });
  });
});
