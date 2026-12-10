import type { PublicPage } from "@/lib/api/types";

/**
 * Lecture typée du contenu des sections. L'API garantit la forme de chaque section (catalogue côté
 * serveur) ; un champ facultatif vide vaut "". Une section masquée ou absente vaut `undefined` : la page
 * s'affiche sans elle.
 */

export interface Heading {
  eyebrow?: string | undefined;
  title?: string | undefined;
  description?: string | undefined;
}

export interface Cta {
  ctaLabel?: string | undefined;
  ctaUrl?: string | undefined;
}

export interface Figure {
  /** Avant la valeur (« + 61 000 ») ; seulement dans les sections qui le proposent. */
  prefix?: string | undefined;
  value: number;
  suffix?: string | undefined;
  label: string;
  icon?: string | undefined;
}

export interface Card {
  icon?: string | undefined;
  title: string;
  text?: string | undefined;
  linkUrl?: string | undefined;
}

export interface Step {
  title: string;
  text?: string | undefined;
}

/** Section d'une page, ou `undefined` si elle n'est pas publiée. */
export function sectionOf<T = Heading & Cta & Record<string, unknown>>(
  page: PublicPage | null,
  key: string,
): T | undefined {
  return page?.sections[key] as T | undefined;
}

/** Vrai pour une chaîne non vide : les champs facultatifs vides valent "". */
export function filled(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

/** Découpe un texte saisi en paragraphes (séparés par une ligne vide). */
export function paragraphs(text: string | undefined): string[] {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/** Valeur d'un appel de chargement, ou `fallback` s'il échoue : une API indisponible ne casse pas la page. */
export async function settle<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

/** Variante qui distingue « absent » (404) d'une panne : utile aux pages de détail. */
export async function settleOrNull<T>(promise: Promise<T>): Promise<T | null> {
  return settle<T | null>(promise, null);
}
