import type { Pool, RowDataPacket } from "mysql2/promise";
import type { TrainingFields } from "../../../domain/entities/trainings/Training.js";
import type { TrainingRepository } from "../../../domain/repositories/content/ContentRepositories.js";
import { MysqlContentRepository, MysqlSluggedContentRepository } from "../shared/MysqlContentRepository.js";
import {
  ALBUMS,
  ARTICLES,
  FAQS,
  INTAKES,
  JOB_OFFERS,
  PARTNERS,
  PRESS_ARTICLES,
  PROJECTS,
  PROMOTIONS,
  TESTIMONIALS,
  TRAININGS,
} from "./contentTables.js";

export class MysqlTrainingRepository extends MysqlSluggedContentRepository<TrainingFields> implements TrainingRepository {
  constructor(pool: Pool) {
    super(pool, TRAININGS);
  }

  async countByCategory(categoryId: string): Promise<number> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM trainings WHERE category_id = :categoryId",
      { categoryId },
    );
    return Number(rows[0]?.["total"] ?? 0);
  }
}

/** Dépôts MySQL de toutes les collections publiables, prêts à être injectés (voir index.ts). */
export function createMysqlContentRepositories(pool: Pool) {
  return {
    trainings: new MysqlTrainingRepository(pool),
    intakes: new MysqlContentRepository(pool, INTAKES),
    projects: new MysqlSluggedContentRepository(pool, PROJECTS),
    articles: new MysqlSluggedContentRepository(pool, ARTICLES),
    testimonials: new MysqlContentRepository(pool, TESTIMONIALS),
    partners: new MysqlContentRepository(pool, PARTNERS),
    albums: new MysqlContentRepository(pool, ALBUMS),
    pressArticles: new MysqlContentRepository(pool, PRESS_ARTICLES),
    faqs: new MysqlContentRepository(pool, FAQS),
    jobOffers: new MysqlSluggedContentRepository(pool, JOB_OFFERS),
    promotions: new MysqlContentRepository(pool, PROMOTIONS),
  };
}
