import type { UserRole } from "../../entities/users/User.js";

export interface AccountInvitationEmail {
  to: string;
  firstName: string;
  role: UserRole;
  /** Jeton d'activation en clair, placé dans le lien : seule son empreinte est enregistrée. */
  token: string;
}

export interface PasswordResetEmail {
  to: string;
  firstName: string;
  /** Jeton en clair, placé dans le lien de réinitialisation : seule son empreinte est enregistrée. */
  token: string;
}

export interface AccountMailer {
  /** Envoie le lien de réinitialisation du mot de passe. Rejette si l'e-mail n'a pas pu être remis au serveur SMTP. */
  sendPasswordReset(email: PasswordResetEmail): Promise<void>;
  /**
   * Invite un utilisateur qui vient d'être créé à activer son compte, en choisissant son mot de passe.
   * Rejette si l'e-mail n'a pas pu être remis au serveur SMTP.
   */
  sendAccountInvitation(email: AccountInvitationEmail): Promise<void>;
}
