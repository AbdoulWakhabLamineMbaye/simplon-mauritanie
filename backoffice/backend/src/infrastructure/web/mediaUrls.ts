import { env } from "../config/index.js";

// La base ne contient que des chemins (« /uploads/… ») : l'adresse complète est ajoutée dans les réponses
// de l'API, ce qui permet de changer de domaine sans toucher aux contenus enregistrés.

const STORED_MEDIA_PATH = /^\/uploads\/[0-9a-f-]{36}\.(?:jpg|png|webp|pdf|mp4|webm)$/;

export function toPublicMediaUrl(path: string): string {
  return `${env.PUBLIC_URL}${path}`;
}

/** Retire l'adresse de l'API d'une URL de fichier renvoyée par un frontend ; toute autre valeur est rendue telle quelle. */
export function toStoredMediaPath(url: string): string {
  return url.startsWith(`${env.PUBLIC_URL}/`) ? url.slice(env.PUBLIC_URL.length) : url;
}

/**
 * Copie de `value` où chaque chemin de fichier enregistré (image, PDF, vidéo) devient une adresse complète,
 * à toute profondeur. Sûr : seuls les chemins générés par l'API ont cette forme exacte (validée à l'écriture).
 */
export function withPublicMediaUrls<T>(value: T): T {
  if (typeof value === "string") return (STORED_MEDIA_PATH.test(value) ? toPublicMediaUrl(value) : value) as T;
  if (Array.isArray(value)) return value.map((item) => withPublicMediaUrls(item)) as T;
  if (value instanceof Date || value === null || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withPublicMediaUrls(item)])) as T;
}
