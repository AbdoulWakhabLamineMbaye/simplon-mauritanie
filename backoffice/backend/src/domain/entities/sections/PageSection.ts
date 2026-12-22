import type { Author } from "../shared/Author.js";
import type { PublicationStatus } from "../shared/Publication.js";

/** Contenu d'une section, conforme à son modèle du catalogue (SectionCatalog.ts). */
export type SectionContent = Record<string, unknown>;

/**
 * Contenu enregistré d'une section de page. Une section « draft » est masquée sur le site : la page
 * s'affiche sans elle.
 */
export interface PageSection {
  page: string;
  key: string;
  content: SectionContent;
  status: PublicationStatus;
  updatedBy: Author | null;
  updatedAt: Date;
}

/**
 * Version précédente conservée d'une section : l'état remplacé à chaque enregistrement
 * qui modifie réellement le contenu ou le statut. `createdAt` est la date de cet
 * enregistrement remplacé, pas celle de l'archivage.
 */
export interface PageSectionVersion {
  id: string;
  page: string;
  key: string;
  content: SectionContent;
  status: PublicationStatus;
  updatedBy: Author | null;
  createdAt: Date;
}
