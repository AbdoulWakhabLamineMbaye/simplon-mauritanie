import { describe, expect, it, vi } from "vitest";

import {
  ApiError,
  apiFieldErrors,
  apiRequest,
  errorMessage,
  withoutFieldErrors,
} from "@/lib/api/client";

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

  it("ne vient pas de formats hors contrat quand l'erreur arrive de l'API", async () => {
    const fromPayload = async (payload: unknown) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: false,
          status: 400,
          json: () => Promise.resolve(payload),
        }),
      );
      try {
        await apiRequest("/contrat");
        throw new Error("La requête aurait dû échouer.");
      } catch (error) {
        if (!(error instanceof ApiError)) throw error;
        return error;
      } finally {
        vi.unstubAllGlobals();
      }
    };

    const error = await fromPayload({
      error: {
        code: "INVALID_INPUT",
        message: "Données invalides",
        fields: [
          { field: "email", message: "Adresse invalide" },
          { field: "content.items.0.text", message: "Texte requis" },
          { field: 42, message: "Champ non textuel" },
          { field: "password" },
          { path: "name", message: "Mauvaise clé" },
          { field: "title", message: ["Trop court"] },
          null,
        ],
      },
    });
    expect(error.fields).toEqual([
      { field: "email", message: "Adresse invalide" },
      { field: "content.items.0.text", message: "Texte requis" },
    ]);
    expect(apiFieldErrors(error, "content.")).toEqual({
      email: "Adresse invalide",
      "items.0.text": "Texte requis",
    });

    const dictionary = await fromPayload({
      error: { code: "INVALID_INPUT", message: "Données invalides", fields: { email: "…" } },
    });
    expect(apiFieldErrors(dictionary)).toEqual({});

    const details = await fromPayload({
      error: {
        code: "INVALID_INPUT",
        message: "Données invalides",
        details: [{ field: "email", message: "Adresse invalide" }],
      },
    });
    expect(apiFieldErrors(details)).toEqual({});
  });

  it("traduit un 429 en message indiquant le délai d'attente (Retry-After)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        headers: new Headers({ "retry-after": "754" }),
        json: () =>
          Promise.resolve({
            error: {
              code: "TOO_MANY_REQUESTS",
              message: "Trop de tentatives. Réessayez dans environ 13 minutes.",
            },
          }),
      }),
    );
    try {
      await apiRequest("/auth/login");
      throw new Error("La requête aurait dû échouer.");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).retryAfterSeconds).toBe(754);
      expect(errorMessage(error)).toBe("Trop de tentatives. Réessayez dans environ 13 minutes.");
    } finally {
      vi.unstubAllGlobals();
    }

    const soon = new ApiError("Trop de tentatives.", 429, "TOO_MANY_REQUESTS", [], 30);
    expect(errorMessage(soon)).toBe("Trop de tentatives. Réessayez dans moins d’une minute.");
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
