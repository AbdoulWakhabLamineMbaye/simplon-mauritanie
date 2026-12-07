// Adresse d'une catégorie de formations dans le site (`/formations?categorie=<slug>`).
//
// L'API ne fixe le slug d'une catégorie qu'à sa création : une catégorie renommée garde l'ancien
// (« Acculturation » → « inclusion-numerique »). Le site fabrique donc le slug à partir du nom actuel, et
// accepte encore l'ancien pour ne casser aucun lien déjà partagé.

import type { TrainingCategory } from "@/lib/api/types";

/** « Suite de parcours » → « suite-de-parcours » (minuscules, sans accents, tirets). */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Slug d'une catégorie dans les adresses du site : tiré de son nom actuel. */
export function categorySlug(category: Pick<TrainingCategory, "name" | "slug">): string {
  return slugify(category.name) || category.slug;
}

/** Catégorie désignée par le paramètre `categorie` : slug tiré du nom, ou ancien slug de l'API. */
export function findCategory<T extends Pick<TrainingCategory, "name" | "slug">>(
  categories: T[],
  param: string | undefined,
): T | undefined {
  if (!param) return undefined;
  return (
    categories.find((item) => categorySlug(item) === param) ??
    categories.find((item) => item.slug === param)
  );
}
