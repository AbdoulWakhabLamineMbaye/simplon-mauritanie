/**
 * Transforme un titre en identifiant lisible pour une adresse web :
 * « Cérémonie de remise des certificats » devient « ceremonie-de-remise-des-certificats ».
 * `fallback` est utilisé si le titre ne contient aucun caractère exploitable.
 */
export function slugify(title: string, fallback: string): string {
  const slug = title
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
  return slug || fallback;
}

/**
 * Retourne `base` s'il est libre, sinon la première variante libre : « base-2 », « base-3 », etc.
 * Deux contenus peuvent ainsi porter le même titre sans partager la même adresse.
 */
export async function uniqueSlug(base: string, exists: (slug: string) => Promise<boolean>): Promise<string> {
  let slug = base;
  for (let suffix = 2; await exists(slug); suffix += 1) {
    slug = `${base}-${suffix}`;
  }
  return slug;
}
