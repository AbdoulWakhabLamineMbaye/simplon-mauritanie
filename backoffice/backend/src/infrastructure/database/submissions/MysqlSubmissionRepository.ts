import { randomUUID } from "node:crypto";
import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { SqlParams } from "../sql.js";
import { submissionNotFound } from "../../../domain/errors/DomainError.js";
import { offsetOf, type PageRequest, type Paginated } from "../../../domain/entities/shared/Pagination.js";
import type {
  Submission,
  SubmissionAttachment,
  SubmissionKind,
  SubmissionStatus,
  SubmissionValue,
} from "../../../domain/entities/submissions/Submission.js";
import type {
  DailyCount,
  NewSubmission,
  SubmissionChanges,
  SubmissionCounts,
  SubmissionFilter,
  SubmissionRepository,
  SubmissionStats,
  WeeklyKindCount,
} from "../../../domain/repositories/submissions/SubmissionRepository.js";

interface SubmissionRow extends RowDataPacket {
  id: string;
  kind: SubmissionKind;
  status: SubmissionStatus;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  target_id: string | null;
  data: Record<string, SubmissionValue> | string;
  attachments: SubmissionAttachment[] | string;
  notes: string;
  read_at: Date | null;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

const SELECT = `SELECT id, kind, status, full_name, email, phone, subject, target_id, data, attachments, notes,
  read_at, deleted_at, created_at, updated_at FROM submissions`;

const parse = <T>(value: T | string): T => (typeof value === "string" ? (JSON.parse(value) as T) : value);

function toSubmission(row: SubmissionRow): Submission {
  return {
    id: row.id,
    kind: row.kind,
    status: row.status,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    targetId: row.target_id,
    data: parse(row.data),
    attachments: parse(row.attachments),
    notes: row.notes,
    readAt: row.read_at,
    deletedAt: row.deleted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Échappe les caractères spéciaux de LIKE : une recherche « 100% » cherche bien le texte « 100% ». */
const likePattern = (search: string) => `%${search.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;

function whereClause(filter: SubmissionFilter): { where: string; params: SqlParams } {
  // Les conditions sont écrites ici ; seules les valeurs viennent des données reçues, en paramètres.
  const conditions = [filter.trashed ? "deleted_at IS NOT NULL" : "deleted_at IS NULL"];
  const params: SqlParams = {};
  if (filter.kind) {
    conditions.push("kind = :kind");
    params["kind"] = filter.kind;
  }
  if (filter.status) {
    conditions.push("status = :status");
    params["status"] = filter.status;
  }
  if (filter.unreadOnly) conditions.push("read_at IS NULL");
  if (filter.from) {
    conditions.push("created_at >= :from");
    params["from"] = filter.from;
  }
  if (filter.to) {
    conditions.push("created_at <= :to");
    params["to"] = filter.to;
  }
  if (filter.search?.trim()) {
    conditions.push("(full_name LIKE :search OR email LIKE :search OR phone LIKE :search OR subject LIKE :search)");
    params["search"] = likePattern(filter.search.trim());
  }
  return { where: `WHERE ${conditions.join(" AND ")}`, params };
}

export class MysqlSubmissionRepository implements SubmissionRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(submission: NewSubmission): Promise<Submission> {
    const id = randomUUID();
    await this.pool.execute(
      `INSERT INTO submissions (id, kind, status, full_name, email, phone, subject, target_id, data, attachments, notes)
       VALUES (:id, :kind, :status, :fullName, :email, :phone, :subject, :targetId, :data, :attachments, '')`,
      {
        ...submission,
        id,
        data: JSON.stringify(submission.data),
        attachments: JSON.stringify(submission.attachments),
      },
    );
    return this.getById(id);
  }

  async findById(id: string): Promise<Submission | null> {
    const [rows] = await this.pool.execute<SubmissionRow[]>(`${SELECT} WHERE id = :id`, { id });
    return rows[0] ? toSubmission(rows[0]) : null;
  }

  async list(filter: SubmissionFilter, page: PageRequest): Promise<Paginated<Submission>> {
    const { where, params } = whereClause(filter);
    // LIMIT et OFFSET sont des entiers déjà validés, écrits dans la requête (limite des requêtes préparées de MySQL).
    const limit = Math.trunc(page.pageSize);
    const offset = Math.trunc(offsetOf(page));
    const [rows] = await this.pool.execute<SubmissionRow[]>(
      `${SELECT} ${where} ORDER BY created_at DESC, id LIMIT ${limit} OFFSET ${offset}`,
      params,
    );
    const [totals] = await this.pool.execute<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM submissions ${where}`, params);
    return { items: rows.map(toSubmission), total: Number(totals[0]?.["total"] ?? 0), page: page.page, pageSize: limit };
  }

  async findAll(filter: SubmissionFilter): Promise<Submission[]> {
    const { where, params } = whereClause(filter);
    const [rows] = await this.pool.execute<SubmissionRow[]>(`${SELECT} ${where} ORDER BY created_at DESC, id`, params);
    return rows.map(toSubmission);
  }

  async update(id: string, changes: SubmissionChanges): Promise<Submission> {
    const assignments: string[] = [];
    const params: SqlParams = { id };
    if (changes.status !== undefined) {
      assignments.push("status = :status");
      params["status"] = changes.status;
    }
    if (changes.notes !== undefined) {
      assignments.push("notes = :notes");
      params["notes"] = changes.notes;
    }
    if (changes.readAt !== undefined) {
      assignments.push("read_at = :readAt");
      params["readAt"] = changes.readAt;
    }
    if (assignments.length > 0) {
      const [result] = await this.pool.execute<ResultSetHeader>(
        `UPDATE submissions SET ${assignments.join(", ")} WHERE id = :id`,
        params,
      );
      if (result.affectedRows === 0) throw submissionNotFound();
    }
    return this.getById(id);
  }

  async trash(ids: string[]): Promise<number> {
    if (ids.length === 0) return 0;
    const placeholders = ids.map((_, index) => `:id${index}`).join(", ");
    const params = Object.fromEntries(ids.map((id, index) => [`id${index}`, id]));
    const [result] = await this.pool.execute<ResultSetHeader>(
      `UPDATE submissions SET deleted_at = CURRENT_TIMESTAMP(3) WHERE deleted_at IS NULL AND id IN (${placeholders})`,
      params,
    );
    return result.affectedRows;
  }

  async restore(id: string): Promise<Submission> {
    const [result] = await this.pool.execute<ResultSetHeader>(
      "UPDATE submissions SET deleted_at = NULL WHERE id = :id AND deleted_at IS NOT NULL",
      { id },
    );
    if (result.affectedRows === 0) throw submissionNotFound();
    return this.getById(id);
  }

  async delete(id: string): Promise<void> {
    const [result] = await this.pool.execute<ResultSetHeader>("DELETE FROM submissions WHERE id = :id", { id });
    if (result.affectedRows === 0) throw submissionNotFound();
  }

  async stats(kind?: SubmissionKind): Promise<SubmissionStats> {
    const where = kind ? "WHERE deleted_at IS NULL AND kind = :kind" : "WHERE deleted_at IS NULL";
    const params = kind ? { kind } : {};
    const [byKindRows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT kind, COUNT(*) AS total, SUM(read_at IS NULL) AS unread FROM submissions ${where} GROUP BY kind ORDER BY kind`,
      params,
    );
    const [byStatusRows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT status AS value, COUNT(*) AS count FROM submissions ${where} GROUP BY status ORDER BY count DESC`,
      params,
    );
    const byKind = byKindRows.map((row) => ({
      kind: row["kind"] as SubmissionKind,
      total: Number(row["total"]),
      unread: Number(row["unread"] ?? 0),
    }));
    return {
      total: byKind.reduce((sum, row) => sum + row.total, 0),
      unread: byKind.reduce((sum, row) => sum + row.unread, 0),
      byKind,
      byStatus: byStatusRows.map((row) => ({ value: String(row["value"]), count: Number(row["count"]) })),
    };
  }

  async countPerDay(from: Date): Promise<DailyCount[]> {
    // Les dates sont stockées en UTC (`timezone: "Z"` du pool) : DATE_FORMAT donne bien le jour UTC.
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS date, COUNT(*) AS count FROM submissions
       WHERE deleted_at IS NULL AND created_at >= :from
       GROUP BY date ORDER BY date`,
      { from },
    );
    return rows.map((row) => ({ date: String(row["date"]), count: Number(row["count"]) }));
  }

  async countPerWeekByKind(from: Date): Promise<WeeklyKindCount[]> {
    // Lundi 00:00 UTC de la semaine (WEEKDAY : lundi = 0), puis regroupement par type.
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT DATE_FORMAT(DATE_SUB(created_at, INTERVAL WEEKDAY(created_at) DAY), '%Y-%m-%d') AS week,
              kind, COUNT(*) AS count
       FROM submissions
       WHERE deleted_at IS NULL AND created_at >= :from
       GROUP BY week, kind
       ORDER BY week, kind`,
      { from },
    );
    return rows.map((row) => ({
      week: String(row["week"]),
      kind: row["kind"] as SubmissionKind,
      count: Number(row["count"]),
    }));
  }

  async countBy(kind: SubmissionKind, field: string): Promise<SubmissionCounts> {
    // `field` vient d'une liste fermée de l'application ; il est revérifié avant d'être écrit dans la requête.
    if (!/^[a-zA-Z]+$/.test(field)) throw new Error(`Regroupement invalide : ${field}`);
    const expression = field === "subject" ? "subject" : `JSON_UNQUOTE(JSON_EXTRACT(data, '$.${field}'))`;
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      `SELECT ${expression} AS value, COUNT(*) AS count FROM submissions
       WHERE deleted_at IS NULL AND kind = :kind GROUP BY value ORDER BY count DESC LIMIT 50`,
      { kind },
    );
    return rows.map((row) => ({ value: String(row["value"] ?? ""), count: Number(row["count"]) }));
  }

  private async getById(id: string): Promise<Submission> {
    const submission = await this.findById(id);
    if (!submission) throw submissionNotFound();
    return submission;
  }
}
