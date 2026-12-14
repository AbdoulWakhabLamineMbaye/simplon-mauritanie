import { randomUUID } from "node:crypto";
import type { DomainError } from "../domain/errors/DomainError.js";
import type { Author } from "../domain/entities/shared/Author.js";
import type { ContentItem, PublicationStatus, SluggedContentItem } from "../domain/entities/shared/Publication.js";
import type { TrainingFields } from "../domain/entities/trainings/Training.js";
import type { TrainingRepository } from "../domain/repositories/content/ContentRepositories.js";
import type {
  ContentChanges,
  ContentRepository,
  NewContent,
  NewSluggedContent,
  SluggedContentRepository,
} from "../domain/repositories/shared/ContentRepository.js";
import type { UserRepository } from "../domain/repositories/users/UserRepository.js";

interface StoredItem {
  id: string;
  slug?: string;
  fields: Record<string, unknown>;
  status: PublicationStatus;
  publishedAt: Date | null;
  publishedById: string | null;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InMemoryContentOptions {
  notFound: () => DomainError;
  /** Ordre des listes ; par défaut : `displayOrder` croissant s'il existe, puis du plus récent au plus ancien. */
  compare?: (a: Record<string, unknown>, b: Record<string, unknown>) => number;
}

/**
 * Clonage explicite des champs stockés. `structuredClone` ne convient pas ici : sous
 * Jest (VM), il renvoie des dates d'un autre contexte JS, que `instanceof Date` ne
 * reconnaît plus : `withPublicMediaUrls` les parcourt alors comme des objets et les vide,
 * et le double cesserait de se comporter comme le dépôt MySQL.
 */
function cloneValue<T>(value: T): T {
  if (Object.prototype.toString.call(value) === "[object Date]") {
    return new Date((value as Date).getTime()) as T;
  }
  if (Array.isArray(value)) return value.map(cloneValue) as T;
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, cloneValue(entry)]),
    ) as T;
  }
  return value;
}

const cloneFields = (fields: Record<string, unknown>) =>
  cloneValue(fields) as Record<string, unknown>;

const defaultCompare = (a: Record<string, unknown>, b: Record<string, unknown>) => {
  const order = Number(a["displayOrder"] ?? 0) - Number(b["displayOrder"] ?? 0);
  if (order !== 0) return order;
  return (b["createdAt"] as Date).getTime() - (a["createdAt"] as Date).getTime();
};

/**
 * Double en mémoire du port ContentRepository, commun à toutes les collections : il se comporte comme
 * MysqlContentRepository (auteurs résolus, erreur « introuvable », ordre d'affichage).
 */
export class InMemoryContentRepository<F, T extends ContentItem<F> = ContentItem<F>> implements ContentRepository<F, T> {
  protected readonly items = new Map<string, StoredItem>();
  private readonly users: UserRepository;
  private readonly options: InMemoryContentOptions;
  private sequence = 0;

  constructor(users: UserRepository, options: InMemoryContentOptions) {
    this.users = users;
    this.options = options;
  }

  async findAll(): Promise<T[]> {
    return this.sorted(await Promise.all([...this.items.values()].map((item) => this.toEntity(item))));
  }

  async findPublished(): Promise<T[]> {
    return (await this.findAll()).filter((item) => item.status === "published");
  }

  async findById(id: string): Promise<T | null> {
    const item = this.items.get(id);
    return item ? this.toEntity(item) : null;
  }

  async countByStatus(): Promise<Record<PublicationStatus, number>> {
    const counts: Record<PublicationStatus, number> = { draft: 0, published: 0 };
    for (const item of this.items.values()) counts[item.status] += 1;
    return counts;
  }

  async create(record: NewContent<F> & { slug?: string }): Promise<T> {
    const { status, publishedAt, publishedById, createdById, slug, ...fields } = record;
    // Horodatage strictement croissant : l'ordre « du plus récent » est stable dans les tests.
    const now = new Date(Date.now() + this.sequence++);
    const item: StoredItem = {
      id: randomUUID(),
      fields: cloneFields(fields),
      status,
      publishedAt,
      publishedById,
      createdById,
      createdAt: now,
      updatedAt: now,
    };
    if (slug !== undefined) item.slug = slug;
    this.items.set(item.id, item);
    return this.toEntity(item);
  }

  async update(id: string, changes: ContentChanges<F>): Promise<T> {
    const item = this.items.get(id);
    if (!item) throw this.options.notFound();
    const { status, publishedAt, publishedById, ...fields } = changes as ContentChanges<F> & Record<string, unknown>;
    for (const [key, value] of Object.entries(fields)) if (value !== undefined) item.fields[key] = cloneValue(value);
    if (status !== undefined) item.status = status;
    if (publishedAt !== undefined) item.publishedAt = publishedAt;
    if (publishedById !== undefined) item.publishedById = publishedById;
    item.updatedAt = new Date();
    return this.toEntity(item);
  }

  async delete(id: string): Promise<void> {
    if (!this.items.delete(id)) throw this.options.notFound();
  }

  protected sorted(items: T[]): T[] {
    const compare = this.options.compare ?? defaultCompare;
    return [...items].sort((a, b) => compare(a as Record<string, unknown>, b as Record<string, unknown>));
  }

  protected async toEntity(item: StoredItem): Promise<T> {
    const entity: Record<string, unknown> = {
      ...cloneFields(item.fields),
      id: item.id,
      status: item.status,
      publishedAt: item.publishedAt,
      publishedBy: await this.author(item.publishedById),
      createdBy: await this.author(item.createdById),
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
    if (item.slug !== undefined) entity["slug"] = item.slug;
    return entity as T;
  }

  private async author(id: string | null): Promise<Author | null> {
    const user = id ? await this.users.findById(id) : null;
    return user ? { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email } : null;
  }
}

export class InMemorySluggedContentRepository<F>
  extends InMemoryContentRepository<F, SluggedContentItem<F>>
  implements SluggedContentRepository<F>
{
  override create(record: NewSluggedContent<F>): Promise<SluggedContentItem<F>> {
    return super.create(record);
  }

  async findPublishedBySlug(slug: string): Promise<SluggedContentItem<F> | null> {
    return (await this.findPublished()).find((item) => item.slug === slug) ?? null;
  }

  async slugExists(slug: string): Promise<boolean> {
    return [...this.items.values()].some((item) => item.slug === slug);
  }
}

export class InMemoryTrainingRepository
  extends InMemorySluggedContentRepository<TrainingFields>
  implements TrainingRepository
{
  async countByCategory(categoryId: string): Promise<number> {
    return [...this.items.values()].filter((item) => item.fields["categoryId"] === categoryId).length;
  }
}
