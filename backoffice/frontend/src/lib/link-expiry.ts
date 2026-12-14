/** Délai avant l'expiration d'un lien reçu par e-mail à partir duquel on avertit la personne. */
export const LINK_EXPIRY_WARNING_MS = 5 * 60 * 1000;

export interface LinkExpiry {
  /** Temps restant avant expiration, ou `null` si l'expiration est inconnue. */
  remainingMs: number | null;
  expired: boolean;
  expiringSoon: boolean;
}

/** État d'un lien e-mail à un instant donné : expiré, sur le point d'expirer (5 min), ou encore valable. */
export function linkExpiry(expiresAt: string | undefined, nowMs: number): LinkExpiry {
  if (!expiresAt) return { remainingMs: null, expired: false, expiringSoon: false };
  const deadline = Date.parse(expiresAt);
  if (Number.isNaN(deadline)) return { remainingMs: null, expired: false, expiringSoon: false };
  const remainingMs = deadline - nowMs;
  return {
    remainingMs,
    expired: remainingMs <= 0,
    expiringSoon: remainingMs > 0 && remainingMs <= LINK_EXPIRY_WARNING_MS,
  };
}

/** « moins d'une minute », « 1 minute », « 4 minutes » : le temps restant avant expiration. */
export function formatRemaining(remainingMs: number): string {
  const minutes = Math.ceil(remainingMs / 60_000);
  if (minutes <= 1) return "moins d’une minute";
  return `${minutes} minutes`;
}
