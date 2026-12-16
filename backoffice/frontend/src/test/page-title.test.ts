import { describe, expect, it } from "vitest";

import { APP_TITLE_SUFFIX, pageTitle } from "@/lib/page-title";

describe("pageTitle", () => {
  it("compose le titre d’onglet avec le suffixe de l’application", () => {
    expect(pageTitle("Équipe")).toBe(`Équipe — ${APP_TITLE_SUFFIX}`);
    expect(pageTitle("Tableau de bord")).toBe(`Tableau de bord — ${APP_TITLE_SUFFIX}`);
  });
});
