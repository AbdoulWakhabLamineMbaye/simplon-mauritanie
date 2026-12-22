import { queryOptions } from "@tanstack/react-query";

import {
  activityApi,
  authApi,
  categoriesApi,
  consentsApi,
  contentApi,
  dashboardApi,
  newsletterApi,
  notificationsApi,
  pagesApi,
  profileApi,
  submissionsApi,
  usersApi,
  type ActivityFilters,
  type SubmissionFilters,
} from "@/lib/api/endpoints";
import type { SubmissionKind } from "@/lib/api/types";
import type { CollectionDefinition } from "@/lib/collections";
import type { ReferenceSource } from "@/lib/fields";
import { queryKeys } from "@/lib/query-keys";

/**
 * Fabriques `queryOptions` : la clé TanStack Query et la fonction de chargement
 * vivent ensemble. Leur type permet notamment de typer `getQueryData` et
 * `setQueryData` à partir de `factory().queryKey`.
 *
 * Les clés d'invalidation par préfixe restent dans `lib/query-keys.ts`.
 */

/** Cadence de rafraîchissement des compteurs et alertes de la coquille (tableau de bord, notifications, pastille). */
export const LIVE_REFRESH_MS = 60_000;
/** Cadence lente des données qui bougent peu (rapport GA4, listes complètes du tableau de bord). */
export const SLOW_REFRESH_MS = 5 * 60_000;
export const dashboardQuery = () =>
  queryOptions({
    queryKey: queryKeys.dashboard.current(),
    queryFn: dashboardApi.get,
    // Compteurs rafraîchis sans recharger la page, à la même cadence que les notifications et la pastille de demandes.
    refetchInterval: LIVE_REFRESH_MS,
  });

/**
 * Rapport GA4 à part du tableau de bord : sa lenteur ne retarde pas les compteurs,
 * et il bouge peu (rafraîchi toutes les 5 minutes, sans marteler Google).
 */
export const audienceReportQuery = () =>
  queryOptions({
    queryKey: queryKeys.audience.report(),
    queryFn: dashboardApi.audience,
    staleTime: SLOW_REFRESH_MS,
    refetchInterval: SLOW_REFRESH_MS,
  });

export const pagesQuery = () =>
  queryOptions({
    queryKey: queryKeys.pages.all(),
    queryFn: pagesApi.list,
  });

export const pageSectionQuery = (pageId: string, sectionKey: string) =>
  queryOptions({
    queryKey: queryKeys.pages.section(pageId, sectionKey),
    queryFn: () => pagesApi.section(pageId, sectionKey),
  });

export const sectionVersionsQuery = (pageId: string, sectionKey: string) =>
  queryOptions({
    queryKey: queryKeys.pages.versions(pageId, sectionKey),
    queryFn: () => pagesApi.versions(pageId, sectionKey),
  });

export const contentListQuery = (collection: Pick<CollectionDefinition, "key" | "path" | "many">) =>
  queryOptions({
    queryKey: queryKeys.content.list(collection.key),
    queryFn: () => contentApi.list(collection.path, collection.many),
  });

export const contentDetailQuery = (
  collection: Pick<CollectionDefinition, "key" | "path" | "one">,
  itemId: string,
) =>
  queryOptions({
    queryKey: queryKeys.content.detail(collection.key, itemId),
    queryFn: () => contentApi.get(collection.path, collection.one, itemId),
  });

export const categoriesQuery = () =>
  queryOptions({
    queryKey: queryKeys.categories.all(),
    queryFn: categoriesApi.list,
  });

export const submissionsMetaQuery = () =>
  queryOptions({
    queryKey: queryKeys.submissions.meta(),
    queryFn: submissionsApi.meta,
    staleTime: Infinity,
  });

export const submissionsListQuery = (filters: SubmissionFilters) =>
  queryOptions({
    queryKey: queryKeys.submissions.list(filters),
    queryFn: () => submissionsApi.list(filters),
  });

export const submissionDetailQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.submissions.detail(id),
    queryFn: () => submissionsApi.get(id),
  });

export const submissionStatsQuery = (kind?: SubmissionKind) =>
  queryOptions({
    queryKey: queryKeys.submissions.stats(kind),
    queryFn: () => submissionsApi.stats(kind),
  });

/**
 * Compteur de la pastille « Boîte de réception » de la coquille.
 * Même clé que les statistiques sans type : l'ouverture d'une demande invalide
 * `statsAll()` et met donc la pastille à jour ; le rafraîchissement périodique
 * (comme la cloche) capte les demandes arrivées entre-temps.
 */
export const unreadSubmissionsQuery = (enabled: boolean) =>
  queryOptions({
    queryKey: queryKeys.submissions.stats(),
    queryFn: () => submissionsApi.stats(),
    enabled,
    refetchInterval: enabled ? LIVE_REFRESH_MS : false,
  });

export const notificationsQuery = () =>
  queryOptions({
    queryKey: queryKeys.notifications.all(),
    queryFn: notificationsApi.list,
    refetchInterval: LIVE_REFRESH_MS,
  });

export const newsletterSubscribersQuery = () =>
  queryOptions({
    queryKey: queryKeys.newsletter.subscribers(),
    queryFn: newsletterApi.list,
  });

export const consentStatsQuery = () =>
  queryOptions({
    queryKey: queryKeys.consents.stats(),
    queryFn: consentsApi.stats,
  });

export const usersQuery = () =>
  queryOptions({
    queryKey: queryKeys.users.all(),
    queryFn: usersApi.list,
  });

export const activityListQuery = (filters: ActivityFilters) =>
  queryOptions({
    queryKey: queryKeys.activity.list(filters),
    queryFn: () => activityApi.list(filters),
  });

export const profileQuery = () =>
  queryOptions({
    queryKey: queryKeys.profile.current(),
    queryFn: profileApi.get,
  });

export const referenceQuery = (source: ReferenceSource) =>
  queryOptions({
    queryKey: queryKeys.references.list(source),
    queryFn: async (): Promise<{ value: string; label: string }[]> =>
      source === "trainingCategories"
        ? (await categoriesApi.list()).map((category) => ({
            value: category.id,
            label: category.name,
          }))
        : (await contentApi.list("trainings", "trainings")).map((training) => ({
            value: training.id,
            label: String(training["title"]),
          })),
  });

export const activationQuery = (token: string | undefined) =>
  queryOptions({
    queryKey: queryKeys.activation.pending(token),
    queryFn: () => authApi.activation(token ?? ""),
    retry: false,
  });

/** Expiration du lien de réinitialisation : un échec (lien invalide ou expiré) ne bloque pas le formulaire. */
export const passwordResetQuery = (token: string | undefined) =>
  queryOptions({
    queryKey: queryKeys.passwordReset.pending(token),
    queryFn: () => authApi.resetPasswordInfo(token ?? ""),
    enabled: Boolean(token),
    retry: false,
  });
