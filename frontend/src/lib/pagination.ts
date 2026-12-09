// Pagination des listes dont la page est dans l'adresse (Actualités, Projets) : une seule règle pour toutes.

/** Lit `?page=` : un entier supérieur à 1, sinon rien (la première page reste hors de l'adresse). */
export function pageSearch(value: unknown): { page?: number } {
  const page = Number(value);
  return Number.isInteger(page) && page > 1 ? { page } : {};
}

/** Découpe une liste en pages ; une page hors limites revient à la plus proche (la première ou la dernière). */
export function paginate<T>(items: readonly T[], requested: number | undefined, perPage: number) {
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const page = Math.min(Math.max(requested ?? 1, 1), pages);
  return { page, pages, visible: items.slice((page - 1) * perPage, page * perPage) };
}
