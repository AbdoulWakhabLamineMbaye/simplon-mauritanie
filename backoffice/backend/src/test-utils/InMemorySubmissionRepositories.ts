import { randomUUID } from "node:crypto";
import { submissionNotFound } from "../domain/errors/DomainError.js";
import type { Attachment } from "../domain/entities/media/Attachment.js";
import { offsetOf, type PageRequest, type Paginated } from "../domain/entities/shared/Pagination.js";
import type { Submission, SubmissionKind } from "../domain/entities/submissions/Submission.js";
import type { AttachmentRepository, NewAttachment } from "../domain/repositories/media/AttachmentRepository.js";
import type {
  DailyCount,
  NewSubmission,
  SubmissionChanges,
  SubmissionCounts,
  SubmissionFilter,
  SubmissionRepository,
  SubmissionStats,
  WeeklyKindCount,
} from "../domain/repositories/submissions/SubmissionRepository.js";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Lundi 00:00 UTC de la semaine contenant `date`. */
function startOfUtcWeek(date: Date): Date {
  const day = date.getUTCDay();
  const mondayOffset = (day + 6) % 7;
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - mondayOffset * DAY_MS,
  );
}

function countValues(values: string[]): SubmissionCounts {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count);
}

export class InMemorySubmissionRepository implements SubmissionRepository {
  readonly submissions = new Map<string, Submission>();
  private sequence = 0;

  async create(submission: NewSubmission): Promise<Submission> {
    const now = new Date(Date.now() + this.sequence++);
    const created: Submission = {
      ...structuredClone(submission),
      id: randomUUID(),
      notes: "",
      readAt: null,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    this.submissions.set(created.id, created);
    return structuredClone(created);
  }

  async findById(id: string): Promise<Submission | null> {
    const submission = this.submissions.get(id);
    return submission ? structuredClone(submission) : null;
  }

  async list(filter: SubmissionFilter, page: PageRequest): Promise<Paginated<Submission>> {
    const matching = await this.findAll(filter);
    const offset = offsetOf(page);
    return {
      items: matching.slice(offset, offset + page.pageSize),
      total: matching.length,
      page: page.page,
      pageSize: page.pageSize,
    };
  }

  async findAll(filter: SubmissionFilter): Promise<Submission[]> {
    const search = filter.search?.trim().toLowerCase();
    return [...this.submissions.values()]
      .filter((submission) => (filter.trashed ? submission.deletedAt !== null : submission.deletedAt === null))
      .filter((submission) => !filter.kind || submission.kind === filter.kind)
      .filter((submission) => !filter.status || submission.status === filter.status)
      .filter((submission) => !filter.unreadOnly || submission.readAt === null)
      .filter((submission) => !filter.from || submission.createdAt >= filter.from)
      .filter((submission) => !filter.to || submission.createdAt <= filter.to)
      .filter(
        (submission) =>
          !search ||
          [submission.fullName, submission.email, submission.phone ?? "", submission.subject].some((value) =>
            value.toLowerCase().includes(search),
          ),
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((submission) => structuredClone(submission));
  }

  async update(id: string, changes: SubmissionChanges): Promise<Submission> {
    const submission = this.submissions.get(id);
    if (!submission) throw submissionNotFound();
    Object.assign(submission, changes, { updatedAt: new Date() });
    return structuredClone(submission);
  }

  async trash(ids: string[]): Promise<number> {
    let count = 0;
    for (const id of ids) {
      const submission = this.submissions.get(id);
      if (submission && submission.deletedAt === null) {
        submission.deletedAt = new Date();
        count += 1;
      }
    }
    return count;
  }

  async restore(id: string): Promise<Submission> {
    const submission = this.submissions.get(id);
    if (!submission || submission.deletedAt === null) throw submissionNotFound();
    submission.deletedAt = null;
    return structuredClone(submission);
  }

  async delete(id: string): Promise<void> {
    if (!this.submissions.delete(id)) throw submissionNotFound();
  }

  async stats(kind?: SubmissionKind): Promise<SubmissionStats> {
    const active = [...this.submissions.values()].filter((s) => s.deletedAt === null && (!kind || s.kind === kind));
    const kinds = [...new Set(active.map((s) => s.kind))].sort();
    const byKind = kinds.map((k) => {
      const ofKind = active.filter((s) => s.kind === k);
      return { kind: k, total: ofKind.length, unread: ofKind.filter((s) => s.readAt === null).length };
    });
    return {
      total: active.length,
      unread: active.filter((s) => s.readAt === null).length,
      byKind,
      byStatus: countValues(active.map((s) => s.status)),
    };
  }

  async countPerDay(from: Date): Promise<DailyCount[]> {
    const counts = new Map<string, number>();
    for (const submission of this.submissions.values()) {
      if (submission.deletedAt !== null || submission.createdAt < from) continue;
      const date = submission.createdAt.toISOString().slice(0, 10);
      counts.set(date, (counts.get(date) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([date, count]) => ({ date, count }))
      .sort((left, right) => left.date.localeCompare(right.date));
  }

  async countPerWeekByKind(from: Date): Promise<WeeklyKindCount[]> {
    const counts = new Map<string, WeeklyKindCount>();
    for (const submission of this.submissions.values()) {
      if (submission.deletedAt !== null || submission.createdAt < from) continue;
      const week = startOfUtcWeek(submission.createdAt).toISOString().slice(0, 10);
      const key = `${week}:${submission.kind}`;
      const current = counts.get(key);
      if (current) current.count += 1;
      else counts.set(key, { week, kind: submission.kind, count: 1 });
    }
    return [...counts.values()].sort(
      (left, right) => left.week.localeCompare(right.week) || left.kind.localeCompare(right.kind),
    );
  }

  async countBy(kind: SubmissionKind, field: string): Promise<SubmissionCounts> {
    const active = [...this.submissions.values()].filter((s) => s.deletedAt === null && s.kind === kind);
    return countValues(active.map((s) => String(field === "subject" ? s.subject : (s.data[field] ?? ""))));
  }
}

export class InMemoryAttachmentRepository implements AttachmentRepository {
  readonly attachments = new Map<string, Attachment>();

  async create(attachment: NewAttachment): Promise<Attachment> {
    const created: Attachment = { ...attachment, submissionId: null, createdAt: new Date() };
    this.attachments.set(created.id, created);
    return { ...created };
  }

  async findById(id: string): Promise<Attachment | null> {
    const attachment = this.attachments.get(id);
    return attachment ? { ...attachment } : null;
  }

  async findByIds(ids: string[]): Promise<Attachment[]> {
    return ids.flatMap((id) => {
      const attachment = this.attachments.get(id);
      return attachment ? [{ ...attachment }] : [];
    });
  }

  async linkToSubmission(ids: string[], submissionId: string): Promise<void> {
    for (const id of ids) {
      const attachment = this.attachments.get(id);
      if (attachment) attachment.submissionId = submissionId;
    }
  }

  async findOrphansBefore(date: Date): Promise<Attachment[]> {
    return [...this.attachments.values()].filter((a) => a.submissionId === null && a.createdAt < date);
  }

  async deleteMany(ids: string[]): Promise<void> {
    for (const id of ids) this.attachments.delete(id);
  }
}
