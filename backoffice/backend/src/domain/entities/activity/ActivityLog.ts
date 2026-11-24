export const ACTIVITY_ACTIONS = [
  "create",
  "update",
  "delete",
  "restore",
  "invite",
  "activate",
  "login",
  "logout",
] as const;

export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

/** Type d'élément concerné par une action (formation, utilisateur, section de page…), en identifiant stable. */
export const ACTIVITY_ENTITY_TYPES = [
  "page_section",
  "training",
  "training_category",
  "intake",
  "project",
  "article",
  "testimonial",
  "partner",
  "album",
  "press_article",
  "faq",
  "job_offer",
  "promotion",
  "submission",
  "subscriber",
  "user",
  "profile",
  "password",
  "session",
] as const;

export type ActivityEntityType = (typeof ACTIVITY_ENTITY_TYPES)[number];

/**
 * Action faite depuis le back-office et qui a modifié la base : qui a fait quoi, sur quel élément, quand.
 * L'auteur et l'élément sont recopiés tels qu'ils étaient au moment de l'action : le journal reste lisible
 * après la suppression de l'un ou de l'autre.
 */
export interface ActivityLog {
  id: string;
  /** `null` si le compte de l'auteur a été supprimé depuis. */
  actorId: string | null;
  actorName: string;
  actorEmail: string;
  action: ActivityAction;
  entityType: ActivityEntityType;
  /** Absent pour les éléments sans identifiant propre (mot de passe, connexion…). */
  entityId: string | null;
  /** Nom de l'élément au moment de l'action (titre, nom, section…). */
  entityLabel: string;
  /** Adresse IP de l'auteur, pour les connexions uniquement. */
  ipAddress: string | null;
  createdAt: Date;
}
