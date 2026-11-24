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
