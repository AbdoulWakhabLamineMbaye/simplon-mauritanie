/** Motifs de refus de la connexion Google, renvoyés par le callback de l'API (`?error=…`). */
export const GOOGLE_ERROR_MESSAGES = {
  google: "Connexion Google refusée. Réessayez, ou connectez-vous par mot de passe.",
  "google-account":
    "Connexion Google réservée aux comptes @simplon.co existants et activés : aucun compte n’a été créé automatiquement.",
  "google-unavailable":
    "Connexion Google momentanément indisponible. Réessayez plus tard, ou connectez-vous par mot de passe.",
  "google-rate":
    "Trop de tentatives de connexion Google. Réessayez dans quelques minutes, ou connectez-vous par mot de passe.",
} as const;

export type GoogleError = keyof typeof GOOGLE_ERROR_MESSAGES;

export function isGoogleError(value: unknown): value is GoogleError {
  return typeof value === "string" && value in GOOGLE_ERROR_MESSAGES;
}
