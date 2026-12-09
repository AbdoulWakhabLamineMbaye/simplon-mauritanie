// Consentement aux cookies, par catégorie. Le choix est gardé sur le navigateur avec la version du bandeau :
// une nouvelle version (changée dans le back-office) redemande le consentement à tous les visiteurs.

export interface ConsentChoices {
  /** Mesure d'audience (Google Analytics). */
  analytics: boolean;
  /** Contenus de tiers et publicité (vidéos intégrées, pixels…). */
  marketing: boolean;
}

export interface StoredConsent {
  version: string;
  choices: ConsentChoices;
  decidedAt: string;
}

const STORAGE_KEY = "smr_cookie_consent";
const VISITOR_KEY = "smr_visitor_id";

export const CONSENT_CHANGED_EVENT = "smr:consent-changed";
export const OPEN_COOKIE_SETTINGS_EVENT = "smr:open-cookie-settings";

/** Rouvre le bandeau cookies sur le détail des choix (lien « Paramètres cookies » du pied de page). */
export function openCookieSettings(): void {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}

/** Choix déjà fait pour cette version du bandeau, ou `null` s'il faut le demander. */
export function readConsent(version: string): StoredConsent | null {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as StoredConsent | null;
    return stored && stored.version === version ? stored : null;
  } catch {
    return null;
  }
}

export function saveConsent(version: string, choices: ConsentChoices): StoredConsent {
  const consent: StoredConsent = { version, choices, decidedAt: new Date().toISOString() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
  } catch {
    // Stockage indisponible (navigation privée…) : le choix vaut pour la page en cours.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: consent }));
  return consent;
}

/** Identifiant aléatoire et anonyme du navigateur, qui relie les preuves de consentement successives. */
export function visitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing) return existing;
    const created = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}
