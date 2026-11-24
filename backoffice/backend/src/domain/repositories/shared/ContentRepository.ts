import type { ContentItem, PublicationStatus, SluggedContentItem } from "../../entities/shared/Publication.js";

/** Champs de publication fixés par les cas d'usage, jamais par les données reçues. */
export interface PublicationRecord {
  status: PublicationStatus;
  publishedAt: Date | null;
  publishedById: string | null;
}

/** Ce qu'il faut pour enregistrer un nouvel élément : ses champs, sa publication et son auteur. */
export type NewContent<F> = F & PublicationRecord & { createdById: string };

export type NewSluggedContent<F> = NewContent<F> & { slug: string };

/** Modifications d'un élément : seuls les champs présents sont changés. Le slug n'en fait jamais partie. */
export type ContentChanges<F> = { [K in keyof F]?: F[K] } & Partial<PublicationRecord>;

/**
 * Port de persistance commun à toutes les collections publiables. Chaque collection en déclare un alias
 * (TrainingRepository, ArticleRepository…) et l'infrastructure en fournit l'adaptateur MySQL.
 */
export interface ContentRepository<F, T extends ContentItem<F> = ContentItem<F>> {
  /** Tous les éléments, brouillons compris, dans l'ordre d'affichage du back-office. */
  findAll(): Promise<T[]>;
  /** Éléments publiés uniquement, dans l'ordre d'affichage du site. */
  findPublished(): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  /** Nombre d'éléments par statut, pour le tableau de bord. */
  countByStatus(): Promise<Record<PublicationStatus, number>>;
  create(record: NewContent<F>): Promise<T>;
  /** Lève l'erreur « introuvable » de la collection si l'élément n'existe pas. */
  update(id: string, changes: ContentChanges<F>): Promise<T>;
  /** Lève l'erreur « introuvable » de la collection si l'élément n'existe pas. */
  delete(id: string): Promise<void>;
}

/** Collection dont chaque élément a sa page sur le site, à une adresse lisible. */
export interface SluggedContentRepository<F> extends Omit<ContentRepository<F, SluggedContentItem<F>>, "create"> {
  create(record: NewSluggedContent<F>): Promise<SluggedContentItem<F>>;
  /** `null` si l'élément n'existe pas ou n'est pas publié. */
  findPublishedBySlug(slug: string): Promise<SluggedContentItem<F> | null>;
  slugExists(slug: string): Promise<boolean>;
}
