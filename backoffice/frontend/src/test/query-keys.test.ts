import { describe, expect, it } from "vitest";

import { queryKeys } from "@/lib/query-keys";

describe("queryKeys", () => {
  it("conserve les préfixes utilisés pour l'invalidation", () => {
    // Une racine de domaine invalide listes, fiches, stats et méta.
    expect(queryKeys.submissions.all()).toEqual(["submissions"]);
    expect(queryKeys.submissions.list({}).slice(0, 1)).toEqual(queryKeys.submissions.all());
    expect(queryKeys.submissions.detail("id-1").slice(0, 1)).toEqual(queryKeys.submissions.all());
    expect(queryKeys.submissions.stats("contact").slice(0, 1)).toEqual(queryKeys.submissions.all());
    expect(queryKeys.submissions.meta().slice(0, 1)).toEqual(queryKeys.submissions.all());

    // Le détail d'un contenu reste sous la racine de sa collection.
    expect(queryKeys.content.all("formations")).toEqual(["content", "formations"]);
    expect(queryKeys.content.list("formations").slice(0, 2)).toEqual(
      queryKeys.content.all("formations"),
    );
    expect(queryKeys.content.detail("formations", "id-1").slice(0, 2)).toEqual(
      queryKeys.content.all("formations"),
    );
  });
});
