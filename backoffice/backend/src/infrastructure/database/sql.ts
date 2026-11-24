/** Valeur acceptée en paramètre d'une requête préparée (voir mysql2). */
export type SqlValue = string | number | boolean | Date | null | Buffer;

/** Paramètres nommés d'une requête préparée : `:nom` dans le SQL. */
export type SqlParams = Record<string, SqlValue>;
