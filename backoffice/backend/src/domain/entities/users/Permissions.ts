import type { UserRole } from "./User.js";

/**
 * Ce que chaque rôle peut faire dans l'administration. Les routes demandent une permission, jamais un rôle :
 * ajouter un rôle ou déplacer un droit se fait ici, sans toucher aux routes.
 */
export const PERMISSIONS = {
  /** Rédiger, modifier et publier les contenus du site (pages, formations, actualités…). */
  "content.edit": ["super_admin", "admin", "editor"],
  /** Supprimer définitivement un contenu. */
  "content.delete": ["super_admin", "admin"],
  /** Paramètres globaux du site : en-tête, pied de page, bandeau cookies, pop-up promotionnels. */
  "settings.manage": ["super_admin", "admin"],
  /** Candidatures, messages et demandes de partenariat : ils contiennent des données personnelles. */
  "inbox.manage": ["super_admin", "admin"],
  /** Abonnés à la newsletter et consentements aux cookies. */
  "audience.manage": ["super_admin", "admin"],
  /** Comptes de l'équipe. Seul un super administrateur gère les comptes super administrateur (voir canManageRole). */
  "users.manage": ["super_admin", "admin"],
  /** Journal d'activité et des connexions. */
  "audit.read": ["super_admin", "admin"],
} as const satisfies Record<string, readonly UserRole[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: UserRole, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly UserRole[]).includes(role);
}

/** Permissions d'un rôle, transmises au frontend pour adapter les menus (le serveur vérifie toujours). */
export function permissionsOf(role: UserRole): Permission[] {
  return (Object.keys(PERMISSIONS) as Permission[]).filter((permission) => can(role, permission));
}

/** Un super administrateur gère tous les comptes ; un administrateur, seulement les administrateurs et éditeurs. */
export function canManageRole(actorRole: UserRole, targetRole: UserRole): boolean {
  return actorRole === "super_admin" || targetRole !== "super_admin";
}
