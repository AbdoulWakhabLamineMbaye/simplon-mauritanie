// Réponses de l'API d'administration (voir docs/api.md). Dates en chaînes ISO 8601.

export type Role = "super_admin" | "admin" | "editor";

export type Permission =
  | "content.edit"
  | "content.delete"
  | "settings.manage"
  | "inbox.manage"
  | "audience.manage"
  | "users.manage"
  | "audit.read";

export interface SessionUser {
  id: string;
  email: string;
  role: Role;
  permissions: Permission[];
  firstName: string;
  lastName: string;
  photo: string | null;
}

export interface Author {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export const PUBLICATION_STATUSES = ["published", "draft"] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

/** Libellés des statuts de publication (filtres, badges). */
export const PUBLICATION_STATUS_LABELS: Record<PublicationStatus, string> = {
  published: "Publié",
  draft: "Brouillon",
};

/** Élément d'une collection publiable, tel que le back-office le reçoit. */
export interface ContentItem {
  id: string;
  slug?: string;
  status: PublicationStatus;
  publishedAt: string | null;
  publishedBy: Author | null;
  createdBy: Author | null;
  createdAt: string;
  updatedAt: string;
  [field: string]: unknown;
}

export interface TrainingCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
}

// --- Sections de pages -------------------------------------------------------------------------

interface FieldBase {
  name: string;
  label: string;
  required: boolean;
  help: string;
}

export type ScalarField =
  | (FieldBase & { type: "text" | "textarea"; max: number })
  | (FieldBase & { type: "url" | "image" | "document" | "video" | "boolean" | "icon" })
  | (FieldBase & { type: "number"; min: number; max: number })
  | (FieldBase & { type: "select"; options: { value: string; label: string }[] });

export type SectionField =
  | ScalarField
  | (FieldBase & { type: "list"; itemLabel: string; max: number; fields: ScalarField[] });

export interface PageSummary {
  id: string;
  label: string;
  path: string | null;
  editable: boolean;
  sections: {
    key: string;
    label: string;
    description: string;
    status: PublicationStatus | null;
    updatedAt: string | null;
    updatedBy: Author | null;
  }[];
}

export interface SectionDetail {
  page: string;
  pageLabel: string;
  pagePath: string | null;
  key: string;
  label: string;
  description: string;
  fields: SectionField[];
  editable: boolean;
  content: Record<string, unknown>;
  status: PublicationStatus;
  updatedAt: string | null;
  updatedBy: Author | null;
}

// --- Demandes reçues -----------------------------------------------------------------------------

/** Tous les types de demandes, dans l'ordre d'affichage du back-office. */
export const SUBMISSION_KINDS = [
  "contact",
  "training_application",
  "job_application",
  "spontaneous_application",
  "partnership_request",
] as const;

export type SubmissionKind = (typeof SUBMISSION_KINDS)[number];

export interface Submission {
  id: string;
  kind: SubmissionKind;
  status: string;
  fullName: string;
  email: string;
  phone: string | null;
  subject: string;
  targetId: string | null;
  data: Record<string, string | number | boolean | string[] | null>;
  attachments: { id: string; role: string; fileName: string; sizeBytes: number }[];
  notes: string;
  readAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubmissionsMeta {
  kinds: {
    kind: SubmissionKind;
    label: string;
    statuses: { value: string; label: string }[];
    fields: { key: string; label: string }[];
    breakdowns: string[];
  }[];
  valueLabels: Record<string, Record<string, string>>;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface SubmissionStats {
  total: number;
  unread: number;
  byKind: { kind: SubmissionKind; total: number; unread: number }[];
  byStatus: { value: string; count: number }[];
  breakdowns: Record<string, { value: string; count: number }[]>;
}

// --- Audience, équipe, journal -----------------------------------------------------------------

export interface Subscriber {
  id: string;
  email: string;
  isActive: boolean;
  source: string;
  unsubscribedAt: string | null;
  createdAt: string;
}

export interface ConsentStats {
  total: number;
  acceptanceRate: { analytics: number; marketing: number };
  byVersion: { version: string; count: number }[];
}

export interface TeamUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  photo: string | null;
  role: Role;
  isActive: boolean;
  activatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityEntry {
  id: string;
  actorId: string | null;
  actorName: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string | null;
  entityLabel: string;
  ipAddress: string | null;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  type: "submission" | "newsletter_subscriber";
  title: string;
  body: string;
  entityId: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface Dashboard {
  content: Record<string, Record<PublicationStatus, number>>;
  submissions: (Omit<SubmissionStats, "breakdowns"> & { latest: Submission[] }) | null;
  newsletter: { activeSubscribers: number } | null;
}
