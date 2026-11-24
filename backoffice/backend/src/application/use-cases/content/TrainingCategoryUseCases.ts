import { categoryInUse, trainingCategoryNotFound } from "../../../domain/errors/DomainError.js";
import { slugify, uniqueSlug } from "../../../domain/entities/shared/slug.js";
import type { TrainingCategory } from "../../../domain/entities/trainings/TrainingCategory.js";
import type { TrainingRepository } from "../../../domain/repositories/content/ContentRepositories.js";
import type {
  TrainingCategoryChanges,
  TrainingCategoryRepository,
} from "../../../domain/repositories/content/TrainingCategoryRepository.js";

export interface TrainingCategoryInput {
  name: string;
  description: string;
  displayOrder: number;
}

export type TrainingCategoryPatch = { [K in keyof TrainingCategoryInput]?: TrainingCategoryInput[K] | undefined };

/** Catégories de formations : liste (publique et back-office), création, modification, suppression. */
export class TrainingCategoryUseCases {
  private readonly categories: TrainingCategoryRepository;
  private readonly trainings: TrainingRepository;

  constructor(categories: TrainingCategoryRepository, trainings: TrainingRepository) {
    this.categories = categories;
    this.trainings = trainings;
  }

  list(): Promise<TrainingCategory[]> {
    return this.categories.findAll();
  }

  async create(input: TrainingCategoryInput): Promise<TrainingCategory> {
    const slug = await uniqueSlug(slugify(input.name, "categorie"), (candidate) => this.categories.slugExists(candidate));
    return this.categories.create({ ...input, slug });
  }

  async update(id: string, input: TrainingCategoryPatch): Promise<TrainingCategory> {
    if (!(await this.categories.findById(id))) throw trainingCategoryNotFound();
    const changes: TrainingCategoryChanges = {};
    if (input.name !== undefined) changes.name = input.name;
    if (input.description !== undefined) changes.description = input.description;
    if (input.displayOrder !== undefined) changes.displayOrder = input.displayOrder;
    return this.categories.update(id, changes);
  }

  /** Refuse de supprimer une catégorie encore utilisée : les formations perdraient leur filtre sans prévenir. */
  async delete(id: string): Promise<void> {
    if (!(await this.categories.findById(id))) throw trainingCategoryNotFound();
    if ((await this.trainings.countByCategory(id)) > 0) throw categoryInUse();
    await this.categories.delete(id);
  }
}
