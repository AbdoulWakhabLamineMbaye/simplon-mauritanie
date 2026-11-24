import type { PageSection, SectionContent } from "../../entities/sections/PageSection.js";
import type { PublicationStatus } from "../../entities/shared/Publication.js";

export interface SectionRecord {
  page: string;
  key: string;
  content: SectionContent;
  status: PublicationStatus;
  updatedById: string | null;
}

export interface PageSectionRepository {
  /** Toutes les sections enregistrées, toutes pages confondues. */
  findAll(): Promise<PageSection[]>;
  findByPage(page: string): Promise<PageSection[]>;
  find(page: string, key: string): Promise<PageSection | null>;
  /** Crée la section ou remplace son contenu et son statut. */
  save(record: SectionRecord): Promise<PageSection>;
}
