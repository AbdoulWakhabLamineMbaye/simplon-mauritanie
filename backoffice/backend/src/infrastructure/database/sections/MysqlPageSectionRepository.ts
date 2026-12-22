import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import type { Pool, RowDataPacket } from "mysql2/promise";
import type {
  PageSection,
  PageSectionVersion,
  SectionContent,
} from "../../../domain/entities/sections/PageSection.js";
import type { PublicationStatus } from "../../../domain/entities/shared/Publication.js";
import {
  SECTION_VERSIONS_LIMIT,
  type PageSectionRepository,
  type SectionRecord,
} from "../../../domain/repositories/sections/PageSectionRepository.js";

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

interface VersionRow extends RowDataPacket {
  id: string;
  page: string;
  section_key: string;
  content: SectionContent | string;
  status: PublicationStatus;
  created_at: Date;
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

const VERSION_SELECT = `
  SELECT v.id, v.page, v.section_key, v.content, v.status, v.created_at,
         u.id AS editor_id, u.first_name AS editor_first_name, u.last_name AS editor_last_name, u.email AS editor_email
  FROM page_section_versions v
  LEFT JOIN users u ON u.id = v.updated_by`;

function parseContent(content: SectionContent | string): SectionContent {
  return typeof content === "string" ? (JSON.parse(content) as SectionContent) : content;
}

function toAuthor(row: {
  editor_id: string | null;
  editor_first_name: string | null;
  editor_last_name: string | null;
  editor_email: string | null;
}) {
  return row.editor_id
    ? {
        id: row.editor_id,
        firstName: row.editor_first_name ?? "",
        lastName: row.editor_last_name ?? "",
        email: row.editor_email ?? "",
      }
    : null;
}

function toVersion(row: VersionRow): PageSectionVersion {
  return {
    id: row.id,
    page: row.page,
    key: row.section_key,
    content: parseContent(row.content),
    status: row.status,
    updatedBy: toAuthor(row),
    createdAt: row.created_at,
  };
}

function toSection(row: SectionRow): PageSection {
  return {
    page: row.page,
    key: row.section_key,
    content: parseContent(row.content),
    status: row.status,
    updatedBy: toAuthor(row),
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
    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();
      // FOR UPDATE verrouille la ligne de la section jusqu'au commit : sans cela, deux
      // enregistrements simultanés liraient le même état (REPEATABLE READ), archiveraient
      // tous les deux cet état et le second écraserait le premier sans qu'il soit conservé.
      const [rows] = await connection.execute<SectionRow[]>(
        `${SELECT} WHERE s.page = :page AND s.section_key = :key FOR UPDATE`,
        { page: record.page, key: record.key },
      );
      const current = rows[0];
      // L'état remplacé devient une version précédente, sauf si l'enregistrement ne change rien
      // (réenregistrement identique : pas de version en double). Comparaison des valeurs et non
      // du texte : MySQL trie les clés des colonnes JSON, l'ordre ne doit pas compter.
      if (
        current &&
        (!isDeepStrictEqual(parseContent(current.content), record.content) ||
          current.status !== record.status)
      ) {
        await connection.execute(
          `INSERT INTO page_section_versions (id, page, section_key, content, status, updated_by, created_at)
           VALUES (:id, :page, :key, :content, :status, :updatedById, :createdAt)`,
          {
            id: randomUUID(),
            page: record.page,
            key: record.key,
            content: JSON.stringify(parseContent(current.content)),
            status: current.status,
            updatedById: current.editor_id,
            createdAt: current.updated_at,
          },
        );
      }
      await connection.execute(
        `INSERT INTO page_sections (page, section_key, content, status, updated_by)
         VALUES (:page, :key, :content, :status, :updatedById)
         ON DUPLICATE KEY UPDATE content = VALUES(content), status = VALUES(status), updated_by = VALUES(updated_by)`,
        { ...record, content: JSON.stringify(record.content) },
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    const saved = await this.find(record.page, record.key);
    if (!saved) throw new Error("La section enregistrée est introuvable.");
    return saved;
  }

  async listVersions(page: string, key: string): Promise<PageSectionVersion[]> {
    const [rows] = await this.pool.execute<VersionRow[]>(
      `${VERSION_SELECT} WHERE v.page = :page AND v.section_key = :key ORDER BY v.created_at DESC LIMIT ${SECTION_VERSIONS_LIMIT}`,
      { page, key },
    );
    return rows.map(toVersion);
  }
}
