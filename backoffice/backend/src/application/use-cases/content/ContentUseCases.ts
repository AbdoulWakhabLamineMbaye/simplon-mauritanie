import type { DomainError } from "../../../domain/errors/DomainError.js";
import { slugify, uniqueSlug } from "../../../domain/entities/shared/slug.js";
import type { ContentItem, PublicationStatus } from "../../../domain/entities/shared/Publication.js";
import type { User } from "../../../domain/entities/users/User.js";
import type { ContentChanges, ContentRepository, PublicationRecord } from "../../../domain/repositories/shared/ContentRepository.js";

/**
 * Cas d'usage communs à toutes les collections publiables (formations, projets, témoignages…).
 * Ils ne connaissent que le port ContentRepository : chaque collection les instancie avec son dépôt
 * (voir application/use-cases/content/contentModule.ts) et n'écrit de cas d'usage propre que pour une règle
 * qui lui est spécifique (rentrées ouvertes, offres en cours…).
 */

/** Champs saisis à la création : les champs de la collection et le statut de publication. */
export type ContentInput<F> = F & { status: PublicationStatus };

/** Champs modifiés : chacun est facultatif ; `undefined` signifie « inchangé ». */
export type ContentPatch<F> = { [K in keyof F]?: F[K] | undefined } & { status?: PublicationStatus | undefined };

/** Champs de publication à enregistrer pour un statut donné, fixés par l'utilisateur connecté. */
export function publicationFor(status: PublicationStatus, actor: User, now = new Date()): PublicationRecord {
  const published = status === "published";
  return { status, publishedAt: published ? now : null, publishedById: published ? actor.id : null };
}

/** Back-office : tous les éléments, brouillons compris. */
export class ListContentUseCase<T> {
  private readonly repository: { findAll(): Promise<T[]> };

  constructor(repository: { findAll(): Promise<T[]> }) {
    this.repository = repository;
  }

  execute(): Promise<T[]> {
    return this.repository.findAll();
  }
}

/** Site public : uniquement les éléments publiés. */
export class ListPublishedContentUseCase<T> {
  private readonly repository: { findPublished(): Promise<T[]> };

  constructor(repository: { findPublished(): Promise<T[]> }) {
    this.repository = repository;
  }

  execute(): Promise<T[]> {
    return this.repository.findPublished();
  }
}

export class GetContentUseCase<T> {
  private readonly repository: { findById(id: string): Promise<T | null> };
  private readonly notFound: () => DomainError;

  constructor(repository: { findById(id: string): Promise<T | null> }, notFound: () => DomainError) {
    this.repository = repository;
    this.notFound = notFound;
  }

  async execute(id: string): Promise<T> {
    const item = await this.repository.findById(id);
    if (!item) throw this.notFound();
    return item;
  }
}

/** Site public : un élément publié, par son adresse lisible. */
export class GetPublishedContentBySlugUseCase<T> {
  private readonly repository: { findPublishedBySlug(slug: string): Promise<T | null> };
  private readonly notFound: () => DomainError;

  constructor(repository: { findPublishedBySlug(slug: string): Promise<T | null> }, notFound: () => DomainError) {
    this.repository = repository;
    this.notFound = notFound;
  }

  async execute(slug: string): Promise<T> {
    const item = await this.repository.findPublishedBySlug(slug);
    if (!item) throw this.notFound();
    return item;
  }
}

/** Règle de construction de l'adresse lisible d'une collection dotée de pages de détail. */
export interface SlugPolicy<F> {
  /** Texte d'où est tiré le slug, en général le titre. */
  source: (fields: F) => string;
  /** Slug utilisé si le texte ne contient aucun caractère exploitable. */
  fallback: string;
  exists: (slug: string) => Promise<boolean>;
}

export type ContentCreator<F, T> = (record: F & PublicationRecord & { createdById: string; slug?: string }) => Promise<T>;

export class CreateContentUseCase<F, T> {
  private readonly create: ContentCreator<F, T>;
  private readonly slugPolicy: SlugPolicy<F> | undefined;

  constructor(create: ContentCreator<F, T>, slugPolicy?: SlugPolicy<F>) {
    this.create = create;
    this.slugPolicy = slugPolicy;
  }

  /** `actor` devient l'auteur et, si l'élément est publié d'emblée, celui qui l'a publié. */
  async execute(actor: User, input: ContentInput<F>): Promise<T> {
    const { status, ...rest } = input;
    const fields = rest as unknown as F;
    const record = { ...fields, ...publicationFor(status, actor), createdById: actor.id };

    if (!this.slugPolicy) return this.create(record);

    const { source, fallback, exists } = this.slugPolicy;
    return this.create({ ...record, slug: await uniqueSlug(slugify(source(fields), fallback), exists) });
  }
}

type UpdatableRepository<F, T> = Pick<ContentRepository<F, T & ContentItem<F>>, "findById" | "update">;

export class UpdateContentUseCase<F, T extends ContentItem<F>> {
  private readonly repository: UpdatableRepository<F, T>;
  private readonly notFound: () => DomainError;

  constructor(repository: UpdatableRepository<F, T>, notFound: () => DomainError) {
    this.repository = repository;
    this.notFound = notFound;
  }

  /** Repasser en brouillon efface la publication : l'élément disparaît du site. */
  async execute(actor: User, id: string, input: ContentPatch<F>): Promise<T> {
    const current = await this.repository.findById(id);
    if (!current) throw this.notFound();

    const { status, ...fields } = input;
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) changes[key] = value;
    }
    if (status !== undefined && status !== current.status) Object.assign(changes, publicationFor(status, actor));

    if (Object.keys(changes).length === 0) return current;
    return this.repository.update(id, changes as ContentChanges<F>);
  }
}

export class DeleteContentUseCase {
  private readonly repository: { delete(id: string): Promise<void> };

  constructor(repository: { delete(id: string): Promise<void> }) {
    this.repository = repository;
  }

  execute(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}
