import type { DomainError } from "../../../domain/errors/DomainError.js";
import type { ContentItem, SluggedContentItem } from "../../../domain/entities/shared/Publication.js";
import type { ContentRepository, SluggedContentRepository } from "../../../domain/repositories/shared/ContentRepository.js";
import {
  CreateContentUseCase,
  DeleteContentUseCase,
  GetContentUseCase,
  GetPublishedContentBySlugUseCase,
  ListContentUseCase,
  ListPublishedContentUseCase,
  UpdateContentUseCase,
} from "./ContentUseCases.js";

/** Jeu complet des cas d'usage d'une collection publiable. */
export interface ContentUseCaseSet<F, T extends ContentItem<F>> {
  list: ListContentUseCase<T>;
  listPublished: ListPublishedContentUseCase<T>;
  get: GetContentUseCase<T>;
  create: CreateContentUseCase<F, T>;
  update: UpdateContentUseCase<F, T>;
  delete: DeleteContentUseCase;
}

export interface SluggedContentUseCaseSet<F> extends ContentUseCaseSet<F, SluggedContentItem<F>> {
  getPublishedBySlug: GetPublishedContentBySlugUseCase<SluggedContentItem<F>>;
}

/** Cas d'usage d'une collection sans page de détail (témoignages, partenaires, FAQ…). */
export function contentUseCases<F>(
  repository: ContentRepository<F>,
  notFound: () => DomainError,
): ContentUseCaseSet<F, ContentItem<F>> {
  return {
    list: new ListContentUseCase(repository),
    listPublished: new ListPublishedContentUseCase(repository),
    get: new GetContentUseCase(repository, notFound),
    create: new CreateContentUseCase<F, ContentItem<F>>((record) => repository.create(record)),
    update: new UpdateContentUseCase<F, ContentItem<F>>(repository, notFound),
    delete: new DeleteContentUseCase(repository),
  };
}

/** Cas d'usage d'une collection dont chaque élément a sa page (formations, projets, actualités…). */
export function sluggedContentUseCases<F>(
  repository: SluggedContentRepository<F>,
  notFound: () => DomainError,
  slug: { source: (fields: F) => string; fallback: string },
): SluggedContentUseCaseSet<F> {
  return {
    list: new ListContentUseCase(repository),
    listPublished: new ListPublishedContentUseCase(repository),
    get: new GetContentUseCase(repository, notFound),
    getPublishedBySlug: new GetPublishedContentBySlugUseCase(repository, notFound),
    create: new CreateContentUseCase<F, SluggedContentItem<F>>(
      (record) => repository.create({ ...record, slug: record.slug ?? slug.fallback }),
      { ...slug, exists: (candidate) => repository.slugExists(candidate) },
    ),
    update: new UpdateContentUseCase<F, SluggedContentItem<F>>(repository, notFound),
    delete: new DeleteContentUseCase(repository),
  };
}
