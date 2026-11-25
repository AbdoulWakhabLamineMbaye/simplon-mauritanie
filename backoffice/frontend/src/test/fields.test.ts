import { describe, expect, it } from "vitest";

import { isValidPassword } from "@/features/auth/password-utils";

import type { SessionUser } from "@/lib/api/types";
import { COLLECTIONS, findCollection } from "@/lib/collections";
import {
  emptyValues,
  fromInputDate,
  toApiValues,
  toFormValues,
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
