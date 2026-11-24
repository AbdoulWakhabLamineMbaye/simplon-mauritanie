/** Catégories de cookies soumises au consentement ; les cookies strictement nécessaires ne le sont pas. */
export const CONSENT_CATEGORIES = ["analytics", "marketing"] as const;

export type ConsentCategory = (typeof CONSENT_CATEGORIES)[number];

export type ConsentChoices = Record<ConsentCategory, boolean>;

/**
 * Preuve d'un choix exprimé dans le bandeau cookies : quel visiteur (identifiant aléatoire du navigateur),
 * quels choix, pour quelle version du bandeau, et quand. Aucune adresse IP n'est conservée.
 */
export interface CookieConsent {
  id: string;
  visitorId: string;
  choices: ConsentChoices;
  policyVersion: string;
  createdAt: Date;
}
