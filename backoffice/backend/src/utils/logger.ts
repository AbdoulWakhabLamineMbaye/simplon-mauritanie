// Point d'entrée unique pour les logs : silencieux pendant les tests, facile à remplacer par pino ou winston plus tard.
const silent = process.env["NODE_ENV"] === "test";

export const logger = {
  info(...args: unknown[]): void {
    if (!silent) console.log(...args);
  },
  warn(...args: unknown[]): void {
    if (!silent) console.warn(...args);
  },
  error(...args: unknown[]): void {
    if (!silent) console.error(...args);
  },
};
