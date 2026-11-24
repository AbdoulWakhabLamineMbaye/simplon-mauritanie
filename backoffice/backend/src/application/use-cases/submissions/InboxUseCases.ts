import { invalidSubmissionStatus, submissionNotFound } from "../../../domain/errors/DomainError.js";
import type { PageRequest, Paginated } from "../../../domain/entities/shared/Pagination.js";
import { isStatusAllowed, type Submission, type SubmissionKind } from "../../../domain/entities/submissions/Submission.js";
import type { AttachmentRepository } from "../../../domain/repositories/media/AttachmentRepository.js";
import type {
  SubmissionChanges,
  SubmissionCounts,
  SubmissionFilter,
  SubmissionRepository,
  SubmissionStats,
} from "../../../domain/repositories/submissions/SubmissionRepository.js";
import type { AttachmentStorage } from "../../../domain/services/media/AttachmentStorage.js";

// Traitement des demandes dans le back-office : boîte de réception, suivi, corbeille et statistiques.

export class ListSubmissionsUseCase {
  private readonly submissions: SubmissionRepository;

  constructor(submissions: SubmissionRepository) {
    this.submissions = submissions;
  }

  execute(filter: SubmissionFilter, page: PageRequest): Promise<Paginated<Submission>> {
    return this.submissions.list(filter, page);
  }
}

/** Ouvre une demande ; la première ouverture la marque comme lue. */
export class OpenSubmissionUseCase {
  private readonly submissions: SubmissionRepository;

  constructor(submissions: SubmissionRepository) {
    this.submissions = submissions;
  }

  async execute(id: string, now = new Date()): Promise<Submission> {
    const submission = await this.submissions.findById(id);
    if (!submission) throw submissionNotFound();
    return submission.readAt ? submission : this.submissions.update(id, { readAt: now });
  }
}

export interface UpdateSubmissionInput {
  status?: string | undefined;
  notes?: string | undefined;
}

/** Change le statut de traitement ou les notes internes d'une demande. */
export class UpdateSubmissionUseCase {
  private readonly submissions: SubmissionRepository;

  constructor(submissions: SubmissionRepository) {
    this.submissions = submissions;
  }

  async execute(id: string, input: UpdateSubmissionInput): Promise<Submission> {
    const submission = await this.submissions.findById(id);
    if (!submission) throw submissionNotFound();

    const changes: SubmissionChanges = {};
    if (input.status !== undefined && input.status !== submission.status) {
      // Chaque type de demande a ses propres statuts : une candidature n'est jamais « répondue ».
      if (!isStatusAllowed(submission.kind, input.status)) throw invalidSubmissionStatus();
      changes.status = input.status;
    }
    if (input.notes !== undefined && input.notes !== submission.notes) changes.notes = input.notes;

    return Object.keys(changes).length === 0 ? submission : this.submissions.update(id, changes);
  }
}

/** Met une ou plusieurs demandes à la corbeille ; elles restent restaurables. */
export class TrashSubmissionsUseCase {
  private readonly submissions: SubmissionRepository;

  constructor(submissions: SubmissionRepository) {
    this.submissions = submissions;
  }

  async execute(ids: string[]): Promise<number> {
    return this.submissions.trash([...new Set(ids)]);
  }
}

export class RestoreSubmissionUseCase {
  private readonly submissions: SubmissionRepository;

  constructor(submissions: SubmissionRepository) {
    this.submissions = submissions;
  }

  execute(id: string): Promise<Submission> {
    return this.submissions.restore(id);
  }
}

/** Suppression définitive (droit à l'effacement) : la demande et ses pièces jointes disparaissent. */
export class DeleteSubmissionUseCase {
  private readonly submissions: SubmissionRepository;
  private readonly attachments: AttachmentRepository;
  private readonly storage: AttachmentStorage;

  constructor(submissions: SubmissionRepository, attachments: AttachmentRepository, storage: AttachmentStorage) {
    this.submissions = submissions;
    this.attachments = attachments;
    this.storage = storage;
  }

  async execute(id: string): Promise<void> {
    const submission = await this.submissions.findById(id);
    if (!submission) throw submissionNotFound();

    const fileIds = submission.attachments.map((file) => file.id);
    await this.submissions.delete(id);
    if (fileIds.length > 0) {
      await Promise.all(fileIds.map((fileId) => this.storage.delete(fileId)));
      await this.attachments.deleteMany(fileIds);
    }
  }
}

/** Regroupements proposés pour chaque type de demande, en plus du statut. */
export const SUBMISSION_BREAKDOWNS: Record<SubmissionKind, readonly string[]> = {
  contact: ["subject"],
  training_application: ["subject", "educationLevel", "currentStatus", "city"],
  job_application: ["subject"],
  spontaneous_application: [],
  partnership_request: ["engagementType", "sector"],
};

export interface SubmissionStatsView extends SubmissionStats {
  breakdowns: Record<string, SubmissionCounts>;
}

export class SubmissionStatsUseCase {
  private readonly submissions: SubmissionRepository;

  constructor(submissions: SubmissionRepository) {
    this.submissions = submissions;
  }

  async execute(kind?: SubmissionKind): Promise<SubmissionStatsView> {
    const stats = await this.submissions.stats(kind);
    const breakdowns: Record<string, SubmissionCounts> = {};
    if (kind) {
      for (const field of SUBMISSION_BREAKDOWNS[kind]) breakdowns[field] = await this.submissions.countBy(kind, field);
    }
    return { ...stats, breakdowns };
  }
}
