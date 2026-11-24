import type { Pool, RowDataPacket } from "mysql2/promise";
import type { PageSection, SectionContent } from "../../../domain/entities/sections/PageSection.js";
import type { PublicationStatus } from "../../../domain/entities/shared/Publication.js";
import type { PageSectionRepository, SectionRecord } from "../../../domain/repositories/sections/PageSectionRepository.js";

interface SectionRow extends RowDataPacket {
  page: string;
  section_key: string;
  content: SectionContent | string;
  status: PublicationStatus;
  updated_at: Date;
  editor_id: string | null;
  editor_first_name: string | null;
  editor_last_name: string | null;
  editor_email: string | null;
}

const SELECT = `
  SELECT s.page, s.section_key, s.content, s.status, s.updated_at,
         u.id AS editor_id, u.first_name AS editor_first_name, u.last_name AS editor_last_name, u.email AS editor_email
  FROM page_sections s
  LEFT JOIN users u ON u.id = s.updated_by`;

function toSection(row: SectionRow): PageSection {
  return {
    page: row.page,
    key: row.section_key,
    content: typeof row.content === "string" ? (JSON.parse(row.content) as SectionContent) : row.content,
    status: row.status,
    updatedBy: row.editor_id
      ? {
          id: row.editor_id,
          firstName: row.editor_first_name ?? "",
          lastName: row.editor_last_name ?? "",
          email: row.editor_email ?? "",
        }
      : null,
    updatedAt: row.updated_at,
  };
}

export class MysqlPageSectionRepository implements PageSectionRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findAll(): Promise<PageSection[]> {
    const [rows] = await this.pool.execute<SectionRow[]>(`${SELECT} ORDER BY s.page, s.section_key`);
    return rows.map(toSection);
  }

  async findByPage(page: string): Promise<PageSection[]> {
    const [rows] = await this.pool.execute<SectionRow[]>(`${SELECT} WHERE s.page = :page`, { page });
    return rows.map(toSection);
  }

  async find(page: string, key: string): Promise<PageSection | null> {
    const [rows] = await this.pool.execute<SectionRow[]>(`${SELECT} WHERE s.page = :page AND s.section_key = :key`, {
      page,
      key,
    });
    return rows[0] ? toSection(rows[0]) : null;
  }

  async save(record: SectionRecord): Promise<PageSection> {
    await this.pool.execute(
      `INSERT INTO page_sections (page, section_key, content, status, updated_by)
       VALUES (:page, :key, :content, :status, :updatedById)
       ON DUPLICATE KEY UPDATE content = VALUES(content), status = VALUES(status), updated_by = VALUES(updated_by)`,
      { ...record, content: JSON.stringify(record.content) },
    );
    const saved = await this.find(record.page, record.key);
    if (!saved) throw new Error("La section enregistrée est introuvable.");
    return saved;
  }
}
