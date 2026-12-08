// Lecture des filtres depuis l'adresse et fusion des modifications.
// Les routes passent ces fonctions à `validateSearch` : une adresse partagée ou
// rechargée donne toujours les mêmes filtres, typés.

import { useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";

import type { FilterChangeOptions } from "@/components/shared/filter-bar";

/** Texte non vide. Les espaces aux extrémités sont conservés pour ne pas gêner la saisie. */
export function readText(value: unknown): string | undefined {
  if (typeof value !== "string" || value.trim() === "") return undefined;
  return value;
}

/** Valeur appartenant à une liste fermée ; tout le reste est ignoré. */
export function readChoice<T extends string>(value: unknown, choices: readonly T[]): T | undefined {
  return typeof value === "string" && (choices as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}

/** Case à cocher : `true` dans l'adresse, ou absente pour un filtre inactif. */
export function readFlag(value: unknown): true | undefined {
  return value === true || value === "true" ? true : undefined;
}

/** Numéro de page : la première page reste absente de l'adresse. */
export function readPage(value: unknown): number | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const page = Number(value);
  return Number.isInteger(page) && page > 1 ? page : undefined;
}

/**
 * Fusionne un changement de filtre et revient à la première page.
 * Fournir `page` dans `changes` permet de changer de page sans la réinitialiser.
 */
export function applyFilterChange<T extends object>(current: T, changes: Partial<T>): T {
  return { ...current, page: undefined, ...changes } as T;
}

/**
 * Navigation des filtres d'une liste : met à jour l'URL (et donc l'état) en conservant
 * les autres filtres. La recherche passe `replace: true` pour ne pas polluer l'historique.
 */
export function useFilterNavigation<T extends object>(
  to: string,
  filters: T,
  params?: Record<string, string>,
): (changes: Partial<T>, options?: FilterChangeOptions) => void {
  const navigate = useNavigate();
  return useCallback(
    (changes: Partial<T>, options?: FilterChangeOptions) => {
      void (navigate as unknown as (opts: Record<string, unknown>) => Promise<void>)({
        to,
        ...(params ? { params } : {}),
        search: applyFilterChange(filters, changes),
        ...(options?.replace ? { replace: true } : {}),
      });
    },
    [filters, navigate, params, to],
  );
}
