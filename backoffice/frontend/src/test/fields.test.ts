import { describe, expect, it } from "vitest";

import { isValidPassword } from "@/lib/password";

import type { SessionUser } from "@/lib/api/types";
import { COLLECTIONS, findCollection } from "@/lib/collections";
import {
  emptyValues,
  fromInputDate,
  toApiValues,
  toFormValues,
  validateFields,
  type FormField,
} from "@/lib/fields";
import { NAVIGATION } from "@/lib/navigation";
import { hasPermission } from "@/lib/session";

describe("conversion des valeurs de formulaire", () => {
  const fields: FormField[] = [
    { name: "title", label: "Titre", type: "text", required: true },
    { name: "seats", label: "Places", type: "number" },
    { name: "deadline", label: "Date limite", type: "date" },
    { name: "tags", label: "Tags", type: "strings" },
    { name: "isFeatured", label: "À la une", type: "boolean" },
  ];

  it("donne une valeur vide adaptée à chaque type", () => {
    expect(emptyValues(fields)).toEqual({
      title: "",
      seats: null,
      deadline: "",
      tags: [],
      isFeatured: false,
    });
  });

  it("convertit les dates et les nombres dans les deux sens", () => {
    const values = toFormValues(fields, {
      title: "Web",
      seats: 20,
      deadline: "2026-12-31T00:00:00.000Z",
      tags: ["a"],
      isFeatured: true,
    });
    expect(values["deadline"]).toBe("2026-12-31");
    expect(toApiValues(fields, { ...values, seats: "" })).toEqual({
      title: "Web",
      seats: null,
      deadline: "2026-12-31",
      tags: ["a"],
      isFeatured: true,
    });
    expect(fromInputDate("", "datetime")).toBeNull();
  });
});

describe("validation des formulaires", () => {
  it("signale les champs obligatoires vides ou remplis d'espaces", () => {
    const fields: FormField[] = [
      { name: "title", label: "Titre", type: "text", required: true },
      { name: "summary", label: "Résumé", type: "textarea" },
      {
        name: "format",
        label: "Format",
        type: "select",
        required: true,
        options: [{ value: "onsite", label: "Présentiel" }],
      },
      { name: "seats", label: "Places", type: "number", required: true },
    ];

    expect(validateFields(fields, { title: "  ", summary: "", format: "", seats: null })).toEqual({
      title: "Ce champ est obligatoire.",
      format: "Ce champ est obligatoire.",
      seats: "Ce champ est obligatoire.",
    });
  });

  it("contrôle les bornes des nombres", () => {
    const fields: FormField[] = [
      { name: "seats", label: "Places", type: "number", min: 1, max: 10 },
    ];

    expect(validateFields(fields, { seats: 0 })).toEqual({
      seats: "La valeur doit être supérieure ou égale à 1.",
    });
    expect(validateFields(fields, { seats: 11 })).toEqual({
      seats: "La valeur doit être inférieure ou égale à 10.",
    });
    expect(validateFields(fields, { seats: 5 })).toEqual({});
  });

  it("refuse les éléments vides des listes de textes et des blocs de contenu", () => {
    const fields: FormField[] = [
      { name: "objectives", label: "Objectifs", type: "strings", required: true },
      { name: "content", label: "Contenu", type: "richtext", required: true },
    ];

    expect(
      validateFields(fields, {
        objectives: ["", "Former les jeunes"],
        content: [
          { type: "paragraph", lead: "", text: "  " },
          { type: "list", items: [""] },
        ],
      }),
    ).toEqual({
      objectives: "Chaque élément doit être rempli.",
      content: "Chaque bloc doit contenir du texte.",
    });

    expect(
      validateFields(fields, {
        objectives: ["Former les jeunes"],
        content: [
          { type: "paragraph", lead: "Objectif", text: "" },
          { type: "list", items: ["Une étape"] },
        ],
      }),
    ).toEqual({});

    // Une liste à moitié remplie est refusée par l'API (`richBlockSchema`) : on la bloque avant l'envoi.
    expect(
      validateFields(fields, {
        objectives: ["Former les jeunes"],
        content: [{ type: "list", items: ["Une étape", ""] }],
      }),
    ).toEqual({ content: "Chaque bloc doit contenir du texte." });
  });

  it("descend dans les listes et préfixe le chemin des erreurs", () => {
    const fields: FormField[] = [
      {
        name: "steps",
        label: "Étapes",
        type: "list",
        itemLabel: "Étape",
        max: 3,
        fields: [{ name: "label", label: "Libellé", type: "text", required: true }],
      },
    ];

    expect(validateFields(fields, { steps: [{ label: "Un" }, { label: "" }] })).toEqual({
      "steps.1.label": "Ce champ est obligatoire.",
    });
  });
});

describe("collections du back-office", () => {
  it("ont des clés uniques et des champs sans doublon", () => {
    const keys = COLLECTIONS.map((collection) => collection.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const collection of COLLECTIONS) {
      const names = collection.fields.map((field) => field.name);
      expect(new Set(names).size).toBe(names.length);
      expect(names).toContain(collection.titleField);
    }
  });

  it("couvrent toutes les collections publiables de l'API", () => {
    expect(COLLECTIONS.map((collection) => collection.path).sort()).toEqual(
      [
        "albums",
        "articles",
        "faqs",
        "intakes",
        "job-offers",
        "partners",
        "press-articles",
        "projects",
        "promotions",
        "testimonials",
        "trainings",
      ].sort(),
    );
    expect(findCollection("inconnue")).toBeUndefined();
  });

  it("déclare comme obligatoires les informations essentielles de chaque contenu", () => {
    const required = (key: string) =>
      findCollection(key)!
        .fields.filter((field) => field.required)
        .map((field) => field.name);

    expect(required("formations")).toEqual(
      expect.arrayContaining([
        "title",
        "categoryId",
        "tag",
        "summary",
        "content",
        "duration",
        "format",
        "location",
      ]),
    );
    expect(required("rentrees")).toEqual(
      expect.arrayContaining([
        "title",
        "description",
        "campus",
        "duration",
        "applicationOpensAt",
        "applicationClosesAt",
        "startsAt",
      ]),
    );
    expect(required("projets")).toEqual(
      expect.arrayContaining([
        "title",
        "summary",
        "description",
        "objectives",
        "partnerNames",
        "period",
        "location",
      ]),
    );
    expect(required("actualites")).toEqual(
      expect.arrayContaining(["title", "excerpt", "content", "category"]),
    );
    expect(required("temoignages")).toEqual(
      expect.arrayContaining(["fullName", "position", "quote"]),
    );
    expect(required("galerie")).toEqual(expect.arrayContaining(["title", "category", "photos"]));
    expect(required("presse")).toEqual(
      expect.arrayContaining(["title", "outlet", "url", "excerpt", "publishedOn"]),
    );
    expect(required("offres")).toEqual(
      expect.arrayContaining([
        "title",
        "summary",
        "description",
        "contractType",
        "location",
        "deadline",
        "missions",
        "profile",
      ]),
    );
  });

  it("n'affichent au menu que ce que le rôle permet", () => {
    const editor: SessionUser = {
      id: "1",
      email: "e@simplon.co",
      role: "editor",
      permissions: ["content.edit"],
      firstName: "",
      lastName: "",
      photo: null,
    };
    const visible = NAVIGATION.flatMap((group) => group.items).filter(
      (item) => !item.permission || hasPermission(editor, item.permission),
    );
    expect(visible.map((item) => item.to)).toContain("/contenus/formations");
    expect(visible.map((item) => item.to)).not.toContain("/demandes");
    expect(visible.map((item) => item.to)).not.toContain("/equipe");
  });
});

describe("règle des mots de passe", () => {
  it("est la même que celle de l'API", () => {
    expect(isValidPassword("Passer1@")).toBe(true);
    expect(isValidPassword("passer1@")).toBe(false);
    expect(isValidPassword("Passer@@")).toBe(false);
    expect(isValidPassword("Passer12")).toBe(false);
    expect(isValidPassword("Pa1@")).toBe(false);
  });
});
