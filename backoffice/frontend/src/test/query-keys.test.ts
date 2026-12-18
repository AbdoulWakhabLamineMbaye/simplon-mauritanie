import { describe, expect, it } from "vitest";

import { queryKeys } from "@/lib/query-keys";
import {
  AUDIENCE_REFRESH_MS,
  LIVE_REFRESH_MS,
  activationQuery,
  audienceReportQuery,
  contentDetailQuery,
  contentListQuery,
  dashboardQuery,
  notificationsQuery,
  pageSectionQuery,
  pagesQuery,
  submissionDetailQuery,
  submissionStatsQuery,
  submissionsMetaQuery,
  unreadSubmissionsQuery,
} from "@/lib/queries";

describe("queryKeys", () => {
  it("conserve les préfixes utilisés pour l'invalidation", () => {
    // Une racine de domaine invalide listes, fiches, stats et méta.
    expect(queryKeys.submissions.all()).toEqual(["submissions"]);
    expect(queryKeys.submissions.lists()).toEqual(["submissions", "list"]);
    expect(queryKeys.submissions.list({}).slice(0, 2)).toEqual(queryKeys.submissions.lists());
    expect(queryKeys.submissions.detail("id-1").slice(0, 1)).toEqual(queryKeys.submissions.all());
    expect(queryKeys.submissions.statsAll()).toEqual(["submissions", "stats"]);
    expect(queryKeys.submissions.stats("contact").slice(0, 2)).toEqual(
      queryKeys.submissions.statsAll(),
    );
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

  it("relie chaque fabrique queryOptions à sa clé", () => {
    const collection = { key: "formations", path: "trainings", many: "trainings", one: "training" };

    expect(dashboardQuery().queryKey).toEqual(queryKeys.dashboard.current());
    expect(audienceReportQuery().queryKey).toEqual(queryKeys.audience.report());
    // Racine à part du tableau de bord : son invalidation (contenus, demandes, abonnés) ne recharge pas le rapport GA4.
    expect(audienceReportQuery().queryKey.slice(0, 1)).toEqual(["audience"]);
    expect(audienceReportQuery().queryKey.slice(0, 1)).not.toEqual(queryKeys.dashboard.current());
    expect(pagesQuery().queryKey).toEqual(queryKeys.pages.all());
    expect(pageSectionQuery("accueil", "hero").queryKey).toEqual(
      queryKeys.pages.section("accueil", "hero"),
    );
    expect(contentListQuery(collection).queryKey).toEqual(queryKeys.content.list("formations"));
    expect(contentDetailQuery(collection, "id-1").queryKey).toEqual(
      queryKeys.content.detail("formations", "id-1"),
    );
    expect(submissionDetailQuery("id-1").queryKey).toEqual(queryKeys.submissions.detail("id-1"));
    expect(submissionStatsQuery("contact").queryKey).toEqual(
      queryKeys.submissions.stats("contact"),
    );
    // La pastille de la coquille partage la clé des statistiques générales :
    // l'ouverture d'une demande, qui invalide `statsAll()`, la met à jour.
    expect(unreadSubmissionsQuery(true).queryKey).toEqual(queryKeys.submissions.stats());
    expect(unreadSubmissionsQuery(true).queryKey.slice(0, 2)).toEqual(
      queryKeys.submissions.statsAll(),
    );
    expect(activationQuery(undefined).queryKey).toEqual(queryKeys.activation.pending(undefined));
  });

  it("conserve les options propres à certaines requêtes", () => {
    expect(submissionsMetaQuery().staleTime).toBe(Infinity);
    // Compteurs du tableau de bord rafraîchis automatiquement, sans recharger la page.
    expect(dashboardQuery().refetchInterval).toBe(LIVE_REFRESH_MS);
    expect(notificationsQuery().refetchInterval).toBe(LIVE_REFRESH_MS);
    expect(unreadSubmissionsQuery(true).refetchInterval).toBe(LIVE_REFRESH_MS);
    expect(unreadSubmissionsQuery(true).enabled).toBe(true);
    expect(unreadSubmissionsQuery(false).enabled).toBe(false);
    expect(unreadSubmissionsQuery(false).refetchInterval).toBe(false);
    expect(activationQuery(undefined).retry).toBe(false);
    expect(audienceReportQuery().staleTime).toBe(AUDIENCE_REFRESH_MS);
    expect(audienceReportQuery().refetchInterval).toBe(AUDIENCE_REFRESH_MS);
  });
});
