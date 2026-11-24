import { randomUUID } from "node:crypto";
import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { SqlParams, SqlValue } from "../sql.js";
import type { DomainError } from "../../../domain/errors/DomainError.js";
import type { Author } from "../../../domain/entities/shared/Author.js";
import type { ContentItem, PublicationStatus, SluggedContentItem } from "../../../domain/entities/shared/Publication.js";
import type {
  ContentChanges,
  ContentRepository,
  NewContent,
  NewSluggedContent,
  SluggedContentRepository,
} from "../../../domain/repositories/shared/ContentRepository.js";

/**
 * Description d'une table de collection publiable. C'est tout ce qu'une collection doit écrire pour obtenir
 * son adaptateur MySQL : les colonnes de publication (status, published_at, published_by, created_by,
 * created_at, updated_at) sont communes à toutes les tables (voir les migrations).
 */
export interface ContentTable<F> {
  table: string;
  /** Colonne SQL de chaque champ. Les noms viennent d'ici, jamais des données reçues. */
  columns: { readonly [K in keyof F]-?: string };
  /** Champs enregistrés en JSON (listes, blocs de texte). */
  json?: readonly (keyof F)[];
  /** Champs enregistrés en BOOLEAN (TINYINT). */
  booleans?: readonly (keyof F)[];
  /** Ordre des listes, en SQL sur l'alias `t`. */
  orderBy: string;
  /** Ordre de la liste publique, s'il diffère (les actualités : de la plus récente à la plus ancienne). */
  publishedOrderBy?: string;
  notFound: () => DomainError;
}

type Row = RowDataPacket & Record<string, unknown>;

function toAuthor(row: Row, prefix: "publisher" | "creator"): Author | null {
  const id = row[`${prefix}_id`];
  if (typeof id !== "string") return null;
  return {
    id,
    firstName: String(row[`${prefix}_first_name`] ?? ""),
    lastName: String(row[`${prefix}_last_name`] ?? ""),
    email: String(row[`${prefix}_email`] ?? ""),
  };
}

/** Adaptateur MySQL commun aux collections publiables. */
export class MysqlContentRepository<F, T extends ContentItem<F> = ContentItem<F>> implements ContentRepository<F, T> {
  protected readonly pool: Pool;
  protected readonly config: ContentTable<F>;
  protected readonly select: string;
  private readonly jsonFields: Set<keyof F>;
  private readonly booleanFields: Set<keyof F>;

  constructor(pool: Pool, config: ContentTable<F>) {
    this.pool = pool;
    this.config = config;
    this.jsonFields = new Set(config.json ?? []);
    this.booleanFields = new Set(config.booleans ?? []);
    // Les deux jointures ramènent l'identité de la personne qui a publié et de celle qui a créé l'élément.
    this.select = `
      SELECT t.*,
             p.id AS publisher_id, p.first_name AS publisher_first_name,
             p.last_name AS publisher_last_name, p.email AS publisher_email,
             c.id AS creator_id, c.first_name AS creator_first_name,
             c.last_name AS creator_last_name, c.email AS creator_email
      FROM ${config.table} t
      LEFT JOIN users p ON p.id = t.published_by
      LEFT JOIN users c ON c.id = t.created_by`;
  }

  async findAll(): Promise<T[]> {
    const [rows] = await this.pool.execute<Row[]>(`${this.select} ORDER BY ${this.config.orderBy}, t.id`);
    return rows.map((row) => this.toEntity(row));
  }

  async findPublished(): Promise<T[]> {
    const order = this.config.publishedOrderBy ?? this.config.orderBy;
    const [rows] = await this.pool.execute<Row[]>(`${this.select} WHERE t.status = 'published' ORDER BY ${order}, t.id`);
    return rows.map((row) => this.toEntity(row));
  }

  async findById(id: string): Promise<T | null> {
    const [rows] = await this.pool.execute<Row[]>(`${this.select} WHERE t.id = :id`, { id });
    return rows[0] ? this.toEntity(rows[0]) : null;
  }

  async countByStatus(): Promise<Record<PublicationStatus, number>> {
    const [rows] = await this.pool.execute<Row[]>(
      `SELECT status, COUNT(*) AS total FROM ${this.config.table} GROUP BY status`,
    );
    const counts: Record<PublicationStatus, number> = { draft: 0, published: 0 };
    for (const row of rows) counts[row["status"] as PublicationStatus] = Number(row["total"]);
    return counts;
  }

  async create(record: NewContent<F> & { slug?: string }): Promise<T> {
    const id = randomUUID();
    const columns = ["id", "status", "published_at", "published_by", "created_by"];
    const params: SqlParams = {
      id,
      status: record.status,
      published_at: record.publishedAt,
      published_by: record.publishedById,
      created_by: record.createdById,
    };
    if (record.slug !== undefined) {
      columns.push("slug");
      params["slug"] = record.slug;
    }
    for (const field of this.fields()) {
      const column = this.config.columns[field];
      columns.push(column);
      params[column] = this.toColumnValue(field, record[field]);
    }

    await this.pool.execute(
      `INSERT INTO ${this.config.table} (${columns.join(", ")}) VALUES (${columns.map((column) => `:${column}`).join(", ")})`,
      params,
    );
    return this.getById(id);
  }

  async update(id: string, changes: ContentChanges<F>): Promise<T> {
    const assignments: string[] = [];
    const params: SqlParams = { id };
    const set = (column: string, value: SqlValue) => {
      assignments.push(`${column} = :${column}`);
      params[column] = value;
    };

    for (const field of this.fields()) {
      const value = (changes as Record<keyof F, unknown>)[field];
      if (value !== undefined) set(this.config.columns[field], this.toColumnValue(field, value));
    }
    if (changes.status !== undefined) set("status", changes.status);
    if (changes.publishedAt !== undefined) set("published_at", changes.publishedAt);
    if (changes.publishedById !== undefined) set("published_by", changes.publishedById);

    if (assignments.length > 0) {
      const [result] = await this.pool.execute<ResultSetHeader>(
        `UPDATE ${this.config.table} SET ${assignments.join(", ")} WHERE id = :id`,
        params,
      );
      if (result.affectedRows === 0) throw this.config.notFound();
    }
    return this.getById(id);
  }

  async delete(id: string): Promise<void> {
    const [result] = await this.pool.execute<ResultSetHeader>(`DELETE FROM ${this.config.table} WHERE id = :id`, { id });
    if (result.affectedRows === 0) throw this.config.notFound();
  }

  protected async getById(id: string): Promise<T> {
    const item = await this.findById(id);
    if (!item) throw this.config.notFound();
    return item;
  }

  protected toEntity(row: Row): T {
    const item: Record<string, unknown> = {
      id: row["id"],
      status: row["status"],
      publishedAt: row["published_at"],
      publishedBy: toAuthor(row, "publisher"),
      createdBy: toAuthor(row, "creator"),
      createdAt: row["created_at"],
      updatedAt: row["updated_at"],
    };
    if ("slug" in row) item["slug"] = row["slug"];
    for (const field of this.fields()) item[field as string] = this.fromColumnValue(field, row[this.config.columns[field]]);
    return item as T;
  }

  private fields(): (keyof F)[] {
    return Object.keys(this.config.columns) as (keyof F)[];
  }

  private toColumnValue(field: keyof F, value: unknown): SqlValue {
    if (this.jsonFields.has(field)) return JSON.stringify(value ?? null);
    return (value ?? null) as SqlValue;
  }

  private fromColumnValue(field: keyof F, value: unknown): unknown {
    if (this.jsonFields.has(field)) return typeof value === "string" ? JSON.parse(value) : value;
    if (this.booleanFields.has(field)) return Boolean(value);
    return value;
  }
}

/** Adaptateur MySQL des collections dont chaque élément a sa page, à une adresse lisible. */
export class MysqlSluggedContentRepository<F>
  extends MysqlContentRepository<F, SluggedContentItem<F>>
  implements SluggedContentRepository<F>
{
  override create(record: NewSluggedContent<F>): Promise<SluggedContentItem<F>> {
    return super.create(record);
  }

  async findPublishedBySlug(slug: string): Promise<SluggedContentItem<F> | null> {
    const [rows] = await this.pool.execute<Row[]>(`${this.select} WHERE t.slug = :slug AND t.status = 'published'`, {
      slug,
    });
    return rows[0] ? this.toEntity(rows[0]) : null;
  }

  async slugExists(slug: string): Promise<boolean> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(`SELECT 1 FROM ${this.config.table} WHERE slug = :slug`, {
      slug,
    });
    return rows.length > 0;
  }
}
