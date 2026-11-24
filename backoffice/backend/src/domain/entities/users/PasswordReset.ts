// Durée de validité d'un lien de réinitialisation du mot de passe.
export const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

export interface PasswordReset {
  id: string;
  tokenHash: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
}
