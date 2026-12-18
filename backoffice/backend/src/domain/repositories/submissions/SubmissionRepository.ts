import type { PageRequest, Paginated } from "../../entities/shared/Pagination.js";
import type {
  Submission,
  SubmissionAttachment,
  SubmissionKind,
  SubmissionStatus,
  SubmissionValue,
} from "../../entities/submissions/Submission.js";

export interface NewSubmission {
  kind: SubmissionKind;
  status: SubmissionStatus;
  fullName: string;
  email: string;
  phone: string | null;
  subject: string;
  targetId: string | null;
  data: Record<string, SubmissionValue>;
  attachments: SubmissionAttachment[];
}

export interface SubmissionChanges {
  status?: SubmissionStatus;
  notes?: string;
  readAt?: Date;
}

export interface SubmissionFilter {
  kind?: SubmissionKind | undefined;
  status?: SubmissionStatus | undefined;
  /** Recherche dans le nom, l'e-mail, le téléphone et l'objet. */
  search?: string | undefined;
  /** Demandes reçues à partir de / jusqu'à cette date (incluses). */
  from?: Date | undefined;
  to?: Date | undefined;
  unreadOnly?: boolean | undefined;
  /** `true` : la corbeille uniquement ; sinon les demandes actives uniquement. */
  trashed?: boolean | undefined;
}

/** Nombre de demandes par valeur d'un regroupement (statut, formation, type d'engagement…). */
export type SubmissionCounts = { value: string; count: number }[];

/** Nombre de demandes reçues un jour donné, `date` au format AAAA-MM-JJ (UTC). */
export interface DailyCount {
  date: string;
  count: number;
}

/** Nombre de demandes reçues un type donné pendant une semaine, `week` = lundi AAAA-MM-JJ (UTC). */
export interface WeeklyKindCount {
  week: string;
  kind: SubmissionKind;
  count: number;
}

export interface SubmissionStats {
  total: number;
  unread: number;
  byKind: { kind: SubmissionKind; total: number; unread: number }[];
  byStatus: SubmissionCounts;
}

export interface SubmissionRepository {
  create(submission: NewSubmission): Promise<Submission>;
  findById(id: string): Promise<Submission | null>;
  /** Une page de demandes, de la plus récente à la plus ancienne. */
  list(filter: SubmissionFilter, page: PageRequest): Promise<Paginated<Submission>>;
  /** Toutes les demandes du filtre, pour un export. */
  findAll(filter: SubmissionFilter): Promise<Submission[]>;
  /** Lève `SUBMISSION_NOT_FOUND` si la demande n'existe pas. */
  update(id: string, changes: SubmissionChanges): Promise<Submission>;
  /** Met à la corbeille ; retourne le nombre de demandes concernées. */
  trash(ids: string[]): Promise<number>;
  /** Sort de la corbeille. Lève `SUBMISSION_NOT_FOUND` si la demande n'y est pas. */
  restore(id: string): Promise<Submission>;
  /** Suppression définitive. Lève `SUBMISSION_NOT_FOUND` si la demande n'existe pas. */
  delete(id: string): Promise<void>;
  /** Statistiques des demandes actives (hors corbeille), éventuellement d'un seul type. */
  stats(kind?: SubmissionKind): Promise<SubmissionStats>;
  /** Demandes actives reçues par jour depuis `from` (jours sans demande omis), de la plus ancienne à la plus récente. */
  countPerDay(from: Date): Promise<DailyCount[]>;
  /** Demandes actives reçues par semaine (lundi UTC) et par type depuis `from`, triées par semaine puis par type. */
  countPerWeekByKind(from: Date): Promise<WeeklyKindCount[]>;
  /**
   * Répartition des demandes actives d'un type selon un champ de leurs réponses (`data`) ou leur objet.
   * `field` vient d'une liste fermée définie par l'application, jamais des données reçues.
   */
  countBy(kind: SubmissionKind, field: string): Promise<SubmissionCounts>;
}
