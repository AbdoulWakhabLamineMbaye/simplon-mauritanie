import { describe, expect, it } from "vitest";

import { queryKeys } from "@/lib/query-keys";

describe("queryKeys", () => {
  it("conserve les préfixes utilisés pour l'invalidation", () => {
    // Les listes de demandes sont invalidées via la racine "submissions".
    expect(queryKeys.submissions.root()).toEqual(["submissions"]);
    expect(queryKeys.submissions.list({})).toEqual(["submissions", {}]);

    // Les stats de demandes partagent leur propre racine.
    expect(queryKeys.submissions.statsRoot()).toEqual(["submission-stats"]);
    expect(queryKeys.submissions.stats("contact").slice(0, 1)).toEqual(
      queryKeys.submissions.statsRoot(),
    );

    // Le détail d'un contenu reste sous la liste de sa collection.
    expect(queryKeys.content.list("formations")).toEqual(["content", "formations"]);
    expect(queryKeys.content.detail("formations", "id-1").slice(0, 2)).toEqual(
      queryKeys.content.list("formations"),
    );
  });
});
