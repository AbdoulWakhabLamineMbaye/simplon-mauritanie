import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { trainingCategoryNotFound } from "../domain/errors/DomainError.js";
import type {
  PageSection,
  PageSectionVersion,
  SectionContent,
} from "../domain/entities/sections/PageSection.js";
import type { TrainingCategory } from "../domain/entities/trainings/TrainingCategory.js";
import type {
  NewTrainingCategory,
  TrainingCategoryChanges,
  TrainingCategoryRepository,
} from "../domain/repositories/content/TrainingCategoryRepository.js";
import {
  SECTION_VERSIONS_LIMIT,
  type PageSectionRepository,
  type SectionRecord,
} from "../domain/repositories/sections/PageSectionRepository.js";

/**
 * Trie récursivement les clés d'un JSON comme MySQL le fait pour ses colonnes JSON
 * (par longueur, puis par octets) : ce double doit se comporter comme la vraie base,
 * où relire un contenu ne redonne jamais les clés dans l'ordre du modèle.
 */
function sortedJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortedJson);
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0))
        .map(([key, entry]) => [key, sortedJson(entry)]),
    );
  }
  return value;
}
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
  private readonly versions: (SectionRecord & { id: string; createdAt: Date })[] = [];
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
    const previous = this.sections.get(`${record.page}.${record.key}`);
    // Même règle que MySQL : l'état remplacé devient une version, sauf si rien ne change.
    // Comparaison des valeurs (insensible à l'ordre des clés, comme l'adaptateur MySQL).
    if (
      previous &&
      (!isDeepStrictEqual(previous.content, record.content) || previous.status !== record.status)
    ) {
      this.versions.push({
        id: randomUUID(),
        page: previous.page,
        key: previous.key,
        content: structuredClone(previous.content),
        status: previous.status,
        updatedById: previous.updatedById,
        createdAt: previous.updatedAt,
      });
    }
    const stored = {
      ...structuredClone(record),
      content: sortedJson(record.content) as SectionContent,
      updatedAt: new Date(),
    };
    this.sections.set(`${record.page}.${record.key}`, stored);
    return this.toSection(stored);
  }

  async listVersions(page: string, key: string): Promise<PageSectionVersion[]> {
    const versions = this.versions
      .filter((v) => v.page === page && v.key === key)
      .reverse()
      .slice(0, SECTION_VERSIONS_LIMIT);
    return Promise.all(
      versions.map(async (version) => ({
        id: version.id,
        page: version.page,
        key: version.key,
        content: structuredClone(version.content),
        status: version.status,
        updatedBy: await this.toAuthor(version.updatedById),
        createdAt: version.createdAt,
      })),
    );
  }

  private async toAuthor(updatedById: string | null) {
    const user = updatedById ? await this.users.findById(updatedById) : null;
    return user
      ? { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email }
      : null;
  }

  private async toSection(section: SectionRecord & { updatedAt: Date }): Promise<PageSection> {
    return {
      page: section.page,
      key: section.key,
      content: structuredClone(section.content),
      status: section.status,
      updatedBy: await this.toAuthor(section.updatedById),
      updatedAt: section.updatedAt,
    };
  }
}
