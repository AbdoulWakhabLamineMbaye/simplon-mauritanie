import type { ConsentCategory, ConsentChoices, CookieConsent } from "../../entities/consents/CookieConsent.js";
import type { PageRequest, Paginated } from "../../entities/shared/Pagination.js";

export interface NewCookieConsent {
  visitorId: string;
  choices: ConsentChoices;
  policyVersion: string;
}

export interface CookieConsentStats {
  total: number;
  /** Part des choix qui acceptent chaque catégorie, de 0 à 1. */
  acceptanceRate: Record<ConsentCategory, number>;
  byVersion: { version: string; count: number }[];
}

export interface CookieConsentRepository {
  create(consent: NewCookieConsent): Promise<CookieConsent>;
  /** Une page des consentements, du plus récent au plus ancien. */
  list(page: PageRequest): Promise<Paginated<CookieConsent>>;
  stats(): Promise<CookieConsentStats>;
}
