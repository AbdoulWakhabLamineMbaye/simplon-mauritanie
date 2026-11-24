import { randomUUID } from "node:crypto";
import { trainingCategoryNotFound } from "../domain/errors/DomainError.js";
import type { PageSection } from "../domain/entities/sections/PageSection.js";
import type { TrainingCategory } from "../domain/entities/trainings/TrainingCategory.js";
import type {
  NewTrainingCategory,
  TrainingCategoryChanges,
  TrainingCategoryRepository,
} from "../domain/repositories/content/TrainingCategoryRepository.js";
import type { PageSectionRepository, SectionRecord } from "../domain/repositories/sections/PageSectionRepository.js";
import type { UserRepository } from "../domain/repositories/users/UserRepository.js";

export class InMemoryTrainingCategoryRepository implements TrainingCategoryRepository {
  readonly categories = new Map<string, TrainingCategory>();

  async findAll(): Promise<TrainingCategory[]> {
    return [...this.categories.values()].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
  }

  async findById(id: string): Promise<TrainingCategory | null> {
    return this.categories.get(id) ?? null;
  }

  async slugExists(slug: string): Promise<boolean> {
    return [...this.categories.values()].some((category) => category.slug === slug);
  }

  async create(category: NewTrainingCategory): Promise<TrainingCategory> {
    const now = new Date();
    const created: TrainingCategory = { ...category, id: randomUUID(), createdAt: now, updatedAt: now };
    this.categories.set(created.id, created);
    return created;
  }

  async update(id: string, changes: TrainingCategoryChanges): Promise<TrainingCategory> {
    const category = this.categories.get(id);
    if (!category) throw trainingCategoryNotFound();
    const updated = { ...category, ...changes, updatedAt: new Date() };
    this.categories.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    if (!this.categories.delete(id)) throw trainingCategoryNotFound();
  }
}

export class InMemoryPageSectionRepository implements PageSectionRepository {
  private readonly sections = new Map<string, SectionRecord & { updatedAt: Date }>();
  private readonly users: UserRepository;

  constructor(users: UserRepository) {
    this.users = users;
  }

  async findAll(): Promise<PageSection[]> {
    return Promise.all([...this.sections.values()].map((section) => this.toSection(section)));
  }

  async findByPage(page: string): Promise<PageSection[]> {
    return (await this.findAll()).filter((section) => section.page === page);
  }

  async find(page: string, key: string): Promise<PageSection | null> {
    const section = this.sections.get(`${page}.${key}`);
    return section ? this.toSection(section) : null;
  }

  async save(record: SectionRecord): Promise<PageSection> {
    const stored = { ...structuredClone(record), updatedAt: new Date() };
    this.sections.set(`${record.page}.${record.key}`, stored);
    return this.toSection(stored);
  }

  private async toSection(section: SectionRecord & { updatedAt: Date }): Promise<PageSection> {
    const user = section.updatedById ? await this.users.findById(section.updatedById) : null;
    return {
      page: section.page,
      key: section.key,
      content: structuredClone(section.content),
      status: section.status,
      updatedBy: user ? { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email } : null,
      updatedAt: section.updatedAt,
    };
  }
}
