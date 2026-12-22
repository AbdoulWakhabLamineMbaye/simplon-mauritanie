import type { ActivityFilters, SubmissionFilters } from "@/lib/api/endpoints";
import type { SubmissionKind } from "@/lib/api/types";
import type { ReferenceSource } from "@/lib/fields";

/** Fabrique centralisée des clés TanStack Query. Garder les formes stables (invalidation par préfixe). */
export const queryKeys = {
  session: {
    current: () => ["session"] as const,
  },
  dashboard: {
    current: () => ["dashboard"] as const,
  },
  audience: {
    // Racine à part du tableau de bord : les chiffres GA4 ne changent pas quand un contenu,
    // une demande ou un abonné est modifié, donc l'invalidation du tableau de bord ne doit pas les recharger.
    report: () => ["audience", "report"] as const,
  },
  pages: {
    all: () => ["pages"] as const,
    section: (pageId: string, sectionKey: string) => ["section", pageId, sectionKey] as const,
    versions: (pageId: string, sectionKey: string) =>
      ["section", pageId, sectionKey, "versions"] as const,
  },
  content: {
    /** Préfixe commun à une collection : invalide sa liste et ses fiches. */
    all: (collectionKey: string) => ["content", collectionKey] as const,
    list: (collectionKey: string) => ["content", collectionKey, "list"] as const,
    detail: (collectionKey: string, itemId: string) =>
      ["content", collectionKey, "detail", itemId] as const,
  },
  categories: {
    all: () => ["categories"] as const,
  },
  submissions: {
    /** Préfixe commun : invalide listes, fiches, statistiques et métadonnées. */
    all: () => ["submissions"] as const,
    /** Préfixe des listes : à utiliser pour invalider les listes sans recharger la fiche ouverte. */
    lists: () => ["submissions", "list"] as const,
    list: (filters: SubmissionFilters) => ["submissions", "list", filters] as const,
    detail: (id: string) => ["submissions", "detail", id] as const,
    /** Préfixe des statistiques : à utiliser pour les invalider sans recharger la fiche ou les métadonnées. */
    statsAll: () => ["submissions", "stats"] as const,
    stats: (kind?: SubmissionKind) => ["submissions", "stats", kind] as const,
    meta: () => ["submissions", "meta"] as const,
  },
  notifications: {
    all: () => ["notifications"] as const,
  },
  newsletter: {
    subscribers: () => ["subscribers"] as const,
  },
  consents: {
    stats: () => ["consent-stats"] as const,
  },
  users: {
    all: () => ["users"] as const,
  },
  activity: {
    list: (query: ActivityFilters) => ["activity", query] as const,
  },
  profile: {
    current: () => ["profile"] as const,
  },
  references: {
    /** Préfixe commun : invalide toutes les listes déroulantes alimentées par l'API. */
    all: () => ["reference"] as const,
    list: (source: ReferenceSource) => ["reference", source] as const,
  },
  activation: {
    pending: (token: string | undefined) => ["activation", token] as const,
  },
  passwordReset: {
    pending: (token: string | undefined) => ["password-reset", token] as const,
  },
} as const;
