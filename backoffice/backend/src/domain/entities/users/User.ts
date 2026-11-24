// Du plus large au plus restreint : super administrateur, administrateur, éditeur (voir Permissions.ts).
export const USER_ROLES = ["super_admin", "admin", "editor"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  /** Chemin de la photo de profil, ou `null` : le site affiche alors une icône. */
  photo: string | null;
  passwordHash: string;
  role: UserRole;
  /** Accès accordé par un administrateur : un compte désactivé ne peut plus se connecter. */
  isActive: boolean;
  /**
   * Date à laquelle le titulaire a choisi son mot de passe depuis le lien reçu par e-mail. `null` : compte
   * en attente d'activation, qui ne peut pas encore se connecter.
   */
  activatedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Vue d'un utilisateur qui peut sortir de l'API : l'empreinte du mot de passe n'en fait jamais partie.
export type PublicUser = Omit<User, "passwordHash">;

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    photo: user.photo,
    role: user.role,
    isActive: user.isActive,
    activatedAt: user.activatedAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/** Nom affiché d'un utilisateur : prénom et nom, ou son e-mail s'il n'en a pas. */
export function displayName(user: Pick<User, "firstName" | "lastName" | "email">): string {
  return `${user.firstName} ${user.lastName}`.trim() || user.email;
}

// Seules les adresses de l'organisation peuvent avoir un compte et se connecter.
export const ALLOWED_EMAIL_DOMAIN = "simplon.co";

export function isAllowedEmail(email: string): boolean {
  return normalizeEmail(email).endsWith(`@${ALLOWED_EMAIL_DOMAIN}`);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
