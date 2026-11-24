/**
 * Demande envoyée depuis un formulaire du site vitrine. Tous les formulaires partagent le même cycle de
 * traitement (statut, notes internes, corbeille, export) ; seules leurs réponses (`data`) diffèrent.
 * Ajouter un formulaire : un type ici, ses statuts, son schéma (validators) et sa politique (application).
 */
export const SUBMISSION_KINDS = [
  "contact",
  "training_application",
  "job_application",
  "spontaneous_application",
  "partnership_request",
] as const;

export type SubmissionKind = (typeof SUBMISSION_KINDS)[number];

/** Statuts de traitement propres à chaque type de demande ; le premier est celui d'une demande reçue. */
export const SUBMISSION_STATUSES = {
  contact: ["new", "in_progress", "answered", "archived"],
  training_application: ["new", "reviewed", "shortlisted", "interviewed", "accepted", "rejected", "waitlisted"],
  job_application: ["new", "reviewed", "shortlisted", "interviewed", "accepted", "rejected"],
  spontaneous_application: ["new", "reviewed", "contacted", "accepted", "rejected"],
  partnership_request: ["new", "reviewed", "contacted", "in_progress", "accepted", "rejected"],
} as const satisfies Record<SubmissionKind, readonly [string, ...string[]]>;

export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[SubmissionKind][number];

export const ALL_SUBMISSION_STATUSES = [
  ...new Set(Object.values(SUBMISSION_STATUSES).flat()),
] as SubmissionStatus[];

export function initialStatus(kind: SubmissionKind): SubmissionStatus {
  return SUBMISSION_STATUSES[kind][0];
}

export function isStatusAllowed(kind: SubmissionKind, status: string): status is SubmissionStatus {
  return (SUBMISSION_STATUSES[kind] as readonly string[]).includes(status);
}

/** Type d'engagement d'une demande de partenariat. */
export const ENGAGEMENT_TYPES = ["recruitment", "pedagogical", "funding", "fabrique", "other"] as const;

export type EngagementType = (typeof ENGAGEMENT_TYPES)[number];

/** Pièce jointe telle qu'elle est rattachée à une demande. */
export interface SubmissionAttachment {
  id: string;
  /** Rôle du fichier : « cv », « coverLetter ». */
  role: string;
  fileName: string;
  sizeBytes: number;
}

/** Valeurs des réponses : texte, nombre, booléen ou liste de textes. Jamais de HTML. */
export type SubmissionValue = string | number | boolean | string[] | null;

export interface Submission {
  id: string;
  kind: SubmissionKind;
  status: SubmissionStatus;
  /** Identité commune à toutes les demandes : recherche, liste et réponse par e-mail. */
  fullName: string;
  email: string;
  phone: string | null;
  /** Objet affiché en liste : sujet du message, formation, poste, type de partenariat… */
  subject: string;
  /** Élément du site concerné : rentrée, formation ou offre d'emploi. */
  targetId: string | null;
  /** Réponses propres au formulaire. */
  data: Record<string, SubmissionValue>;
  attachments: SubmissionAttachment[];
  /** Notes internes de l'équipe, jamais visibles du demandeur. */
  notes: string;
  /** Première ouverture dans le back-office, ou `null` : la demande est encore à lire. */
  readAt: Date | null;
  /** Mise à la corbeille, ou `null`. Une demande à la corbeille peut être restaurée. */
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Nom de chaque type de demande, pour les notifications, les e-mails et les exports. */
export const SUBMISSION_KIND_LABELS: Record<SubmissionKind, string> = {
  contact: "Message de contact",
  training_application: "Candidature à une formation",
  job_application: "Candidature à une offre d'emploi",
  spontaneous_application: "Candidature spontanée",
  partnership_request: "Demande de partenariat",
};

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  new: "Nouvelle",
  in_progress: "En cours",
  answered: "Répondu",
  archived: "Archivée",
  reviewed: "Examinée",
  shortlisted: "Présélectionnée",
  interviewed: "Entretien passé",
  accepted: "Acceptée",
  rejected: "Refusée",
  waitlisted: "Liste d'attente",
  contacted: "Contacté·e",
};

export const ENGAGEMENT_TYPE_LABELS: Record<EngagementType, string> = {
  recruitment: "Recruter un talent Simplon",
  pedagogical: "Partenaire pédagogique",
  funding: "Financer des programmes",
  fabrique: "Créer une fabrique",
  other: "Autre",
};
