import type { TrainingCategory } from "../../entities/trainings/TrainingCategory.js";

export interface NewTrainingCategory {
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
}

export type TrainingCategoryChanges = Partial<Omit<NewTrainingCategory, "slug">>;

export interface TrainingCategoryRepository {
  /** Toutes les catégories, dans l'ordre d'affichage. */
  findAll(): Promise<TrainingCategory[]>;
  findById(id: string): Promise<TrainingCategory | null>;
  slugExists(slug: string): Promise<boolean>;
  create(category: NewTrainingCategory): Promise<TrainingCategory>;
  /** Lève `TRAINING_CATEGORY_NOT_FOUND` si la catégorie n'existe pas. */
  update(id: string, changes: TrainingCategoryChanges): Promise<TrainingCategory>;
  /** Lève `TRAINING_CATEGORY_NOT_FOUND` si la catégorie n'existe pas. */
  delete(id: string): Promise<void>;
}
