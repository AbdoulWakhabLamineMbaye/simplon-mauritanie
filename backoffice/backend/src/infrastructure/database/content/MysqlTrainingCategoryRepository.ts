import { randomUUID } from "node:crypto";
import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { trainingCategoryNotFound } from "../../../domain/errors/DomainError.js";
import type { TrainingCategory } from "../../../domain/entities/trainings/TrainingCategory.js";
import type {
  NewTrainingCategory,
  TrainingCategoryChanges,
  TrainingCategoryRepository,
} from "../../../domain/repositories/content/TrainingCategoryRepository.js";

interface CategoryRow extends RowDataPacket {
  id: string;
  name: string;
  slug: string;
  description: string;
  display_order: number;
  created_at: Date;
  updated_at: Date;
}

const SELECT = "SELECT id, name, slug, description, display_order, created_at, updated_at FROM training_categories";

const UPDATABLE_COLUMNS = {
  name: "name",
  description: "description",
  displayOrder: "display_order",
} as const satisfies Record<keyof TrainingCategoryChanges, string>;

function toCategory(row: CategoryRow): TrainingCategory {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class MysqlTrainingCategoryRepository implements TrainingCategoryRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findAll(): Promise<TrainingCategory[]> {
    const [rows] = await this.pool.execute<CategoryRow[]>(`${SELECT} ORDER BY display_order ASC, name ASC`);
    return rows.map(toCategory);
  }

  async findById(id: string): Promise<TrainingCategory | null> {
    const [rows] = await this.pool.execute<CategoryRow[]>(`${SELECT} WHERE id = :id`, { id });
    return rows[0] ? toCategory(rows[0]) : null;
  }

  async slugExists(slug: string): Promise<boolean> {
    const [rows] = await this.pool.execute<RowDataPacket[]>("SELECT 1 FROM training_categories WHERE slug = :slug", {
      slug,
    });
    return rows.length > 0;
  }

  async create(category: NewTrainingCategory): Promise<TrainingCategory> {
    const id = randomUUID();
    await this.pool.execute(
      `INSERT INTO training_categories (id, name, slug, description, display_order)
       VALUES (:id, :name, :slug, :description, :displayOrder)`,
      { id, ...category },
    );
    return this.getById(id);
  }

  async update(id: string, changes: TrainingCategoryChanges): Promise<TrainingCategory> {
    const assignments: string[] = [];
    const params: Record<string, string | number> = { id };
    for (const key of Object.keys(UPDATABLE_COLUMNS) as (keyof TrainingCategoryChanges)[]) {
      const value = changes[key];
      if (value === undefined) continue;
      assignments.push(`${UPDATABLE_COLUMNS[key]} = :${key}`);
      params[key] = value;
    }
    if (assignments.length > 0) {
      await this.pool.execute(`UPDATE training_categories SET ${assignments.join(", ")} WHERE id = :id`, params);
    }
    return this.getById(id);
  }

  async delete(id: string): Promise<void> {
    const [result] = await this.pool.execute<ResultSetHeader>("DELETE FROM training_categories WHERE id = :id", { id });
    if (result.affectedRows === 0) throw trainingCategoryNotFound();
  }

  private async getById(id: string): Promise<TrainingCategory> {
    const category = await this.findById(id);
    if (!category) throw trainingCategoryNotFound();
    return category;
  }
}
