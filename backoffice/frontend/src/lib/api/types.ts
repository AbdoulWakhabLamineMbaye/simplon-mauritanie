import type { components } from "./schema";

// Types de l'API d'administration : générés depuis le contrat OpenAPI
// (`backoffice/backend/openapi.yaml`), ne pas les redéfinir à la main.

type Schemas = components["schemas"];

export type Role = Schemas["Role"];
export type Permission = Schemas["Permission"];
export type SessionUser = Schemas["SessionUser"];
export type Author = Schemas["Author"];

export const PUBLICATION_STATUSES = ["published", "draft"] as const;
export type PublicationStatus = Schemas["PublicationStatus"];

/** Libellés des statuts de publication (filtres, badges). */
export const PUBLICATION_STATUS_LABELS: Record<PublicationStatus, string> = {
  published: "Publié",
  draft: "Brouillon",
};

/** Élément d'une collection publiable, tel que le back-office le reçoit. */
export type ContentItem = Schemas["ContentItem"];
export type TrainingCategory = Schemas["TrainingCategory"];

// --- Sections de pages -------------------------------------------------------------------------

export type ScalarField = Schemas["ScalarField"];
export type SectionField = Schemas["SectionField"];
export type PageSummary = Schemas["PageSummary"];
export type SectionDetail = Schemas["SectionDetail"];
export type PageSectionVersion = Schemas["PageSectionVersion"];

// --- Demandes reçues -----------------------------------------------------------------------------

/** Tous les types de demandes, dans l'ordre d'affichage du back-office. */
export const SUBMISSION_KINDS = [
  "contact",
  "training_application",
  "job_application",
  "spontaneous_application",
  "partnership_request",
] as const satisfies readonly SubmissionKind[];

export type SubmissionKind = Schemas["SubmissionKind"];
export type Submission = Schemas["Submission"];
export type SubmissionsMeta = Schemas["SubmissionsMeta"];

/** Réponse paginée générique, instanciée par les réponses du contrat. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type SubmissionStats = Schemas["SubmissionStats"];
export type SubmissionStatsByKind = Schemas["SubmissionStatsByKind"];
export type DailyCount = Schemas["DailyCount"];
export type SubmissionKindCount = Schemas["SubmissionKindCount"];
export type WeeklySubmissionStats = Schemas["WeeklySubmissionStats"];

// --- Audience, équipe, journal -----------------------------------------------------------------

export type Subscriber = Schemas["Subscriber"];
export type ConsentStats = Schemas["ConsentStats"];
export type AudienceSource = Schemas["AudienceSource"];
export type AudienceReport = Schemas["AudienceReport"];
export type TeamUser = Schemas["TeamUser"];
export type ActivityEntry = Schemas["ActivityEntry"];
export type AppNotification = Schemas["AppNotification"];

/** Compteurs du tableau de bord ; `content` est indexé par statut de publication. */
export type Dashboard = Omit<Schemas["Dashboard"], "content"> & {
  content: Record<string, Record<PublicationStatus, number>>;
};

// --- Requêtes ------------------------------------------------------------------------------
export type LoginRequest = Schemas["LoginRequest"];
export type PasswordTokenRequest = Schemas["PasswordTokenRequest"];
export type ProfileUpdateRequest = Schemas["ProfileUpdateRequest"];
export type ChangePasswordRequest = Schemas["ChangePasswordRequest"];
export type PageSectionUpdateRequest = Schemas["PageSectionUpdateRequest"];
export type ContentWriteRequest = Schemas["ContentWriteRequest"];
export type TrainingCategoryRequest = Schemas["TrainingCategoryRequest"];
export type TeamUserCreateRequest = Schemas["TeamUserCreateRequest"];
export type NewTeamUser = TeamUserCreateRequest;
export type TeamUserUpdateRequest = Schemas["TeamUserUpdateRequest"];

/** Filtres de la liste des demandes ; les propriétés absentes ou `undefined` sont ignorées par l'API. */
export type SubmissionFilters = Omit<
  Schemas["SubmissionFilters"],
  "kind" | "status" | "search" | "unread" | "trashed" | "page" | "pageSize"
> & {
  kind?: SubmissionKind | undefined;
  status?: string | undefined;
  search?: string | undefined;
  unread?: boolean | undefined;
  trashed?: boolean | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
};

/** Filtres du journal d'activité. */
export type ActivityFilters = Omit<
  Schemas["ActivityFilters"],
  "action" | "entityType" | "offset" | "limit"
> & {
  action?: string | undefined;
  entityType?: string | undefined;
  offset?: number | undefined;
  limit?: number | undefined;
};
