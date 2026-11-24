// Durée de validité du lien d'activation envoyé à un nouveau compte : 48 heures.
export const ACCOUNT_ACTIVATION_TTL_MS = 48 * 60 * 60 * 1000;

/** Lien d'activation d'un compte : son titulaire y choisit lui-même son mot de passe. */
export interface AccountActivation {
  id: string;
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
}
