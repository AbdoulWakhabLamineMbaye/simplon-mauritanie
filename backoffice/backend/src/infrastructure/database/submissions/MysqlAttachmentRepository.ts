import type { Pool, RowDataPacket } from "mysql2/promise";
import type { SqlParams } from "../sql.js";
import type { Attachment } from "../../../domain/entities/media/Attachment.js";
import type { AttachmentRepository, NewAttachment } from "../../../domain/repositories/media/AttachmentRepository.js";

interface AttachmentRow extends RowDataPacket {
  id: string;
  file_name: string;
  size_bytes: number;
  submission_id: string | null;
  created_at: Date;
}

const SELECT = "SELECT id, file_name, size_bytes, submission_id, created_at FROM attachments";

function toAttachment(row: AttachmentRow): Attachment {
  return {
    id: row.id,
    fileName: row.file_name,
    sizeBytes: row.size_bytes,
    submissionId: row.submission_id,
    createdAt: row.created_at,
  };
}

function inList(ids: string[]): { placeholders: string; params: Record<string, string> } {
  return {
    placeholders: ids.map((_, index) => `:id${index}`).join(", "),
    params: Object.fromEntries(ids.map((id, index) => [`id${index}`, id])),
  };
}

export class MysqlAttachmentRepository implements AttachmentRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(attachment: NewAttachment): Promise<Attachment> {
    await this.pool.execute(
      "INSERT INTO attachments (id, file_name, size_bytes) VALUES (:id, :fileName, :sizeBytes)",
      { ...attachment },
    );
    const created = await this.findById(attachment.id);
    if (!created) throw new Error("La pièce jointe enregistrée est introuvable.");
    return created;
  }

  async findById(id: string): Promise<Attachment | null> {
    const [rows] = await this.pool.execute<AttachmentRow[]>(`${SELECT} WHERE id = :id`, { id });
    return rows[0] ? toAttachment(rows[0]) : null;
  }

  async findByIds(ids: string[]): Promise<Attachment[]> {
    if (ids.length === 0) return [];
    const { placeholders, params } = inList(ids);
    const [rows] = await this.pool.execute<AttachmentRow[]>(`${SELECT} WHERE id IN (${placeholders})`, params);
    return rows.map(toAttachment);
  }

  async linkToSubmission(ids: string[], submissionId: string): Promise<void> {
    if (ids.length === 0) return;
    const { placeholders, params } = inList(ids);
    await this.pool.execute(`UPDATE attachments SET submission_id = :submissionId WHERE id IN (${placeholders})`, {
      ...params,
      submissionId,
    });
  }

  async findOrphansBefore(date: Date): Promise<Attachment[]> {
    const [rows] = await this.pool.execute<AttachmentRow[]>(
      `${SELECT} WHERE submission_id IS NULL AND created_at < :date LIMIT 500`,
      { date },
    );
    return rows.map(toAttachment);
  }

  async deleteMany(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    const { placeholders, params } = inList(ids);
    await this.pool.execute(`DELETE FROM attachments WHERE id IN (${placeholders})`, params);
  }
}
