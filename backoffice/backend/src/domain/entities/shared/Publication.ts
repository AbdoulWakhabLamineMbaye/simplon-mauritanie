import type { Author } from "./Author.js";

export const PUBLICATION_STATUSES = ["draft", "published"] as const;

/** « draft » : visible du seul back-office. « published » : visible sur le site vitrine. */
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

/**
 * Cycle de vie commun à tous les contenus publiables (formations, actualités, projets…).
 * `publishedAt` et `publishedBy` ne sont renseignés que tant que le contenu est publié ; ils servent au
 * back-office : le site public n'affiche jamais qui a publié.
 */
export interface Publication {
  status: PublicationStatus;
  publishedAt: Date | null;
  publishedBy: Author | null;
  createdBy: Author | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Élément d'une collection : ses champs propres `F`, son identifiant et son cycle de publication. */
export type ContentItem<F> = { id: string } & F & Publication;

/**
 * Élément doté d'une page de détail sur le site. Le `slug` (identifiant lisible de l'adresse) est fixé à la
 * création : renommer le contenu ne casse pas les liens déjà partagés.
 */
export type SluggedContentItem<F> = ContentItem<F> & { slug: string };

/** Vrai si le contenu est visible sur le site vitrine. */
export function isPublished(item: Pick<Publication, "status">): boolean {
  return item.status === "published";
}
