import type {
  PageSection,
  PageSectionVersion,
  SectionContent,
} from "../../entities/sections/PageSection.js";
import type { PublicationStatus } from "../../entities/shared/Publication.js";

export interface SectionRecord {
  page: string;
  key: string;
  content: SectionContent;
  status: PublicationStatus;
  updatedById: string | null;
}

/** Nombre maximum de versions précédentes servies par `listVersions` (les plus récentes). */
export const SECTION_VERSIONS_LIMIT = 20;

export interface PageSectionRepository {
  /** Toutes les sections enregistrées, toutes pages confondues. */
  findAll(): Promise<PageSection[]>;
  findByPage(page: string): Promise<PageSection[]>;
  find(page: string, key: string): Promise<PageSection | null>;
  /**
   * Crée la section ou remplace son contenu et son statut. Si un état différent existe déjà,
   * il est conservé comme version précédente avant d'être remplacé.
   */
  save(record: SectionRecord): Promise<PageSection>;
  /**
   * Versions précédentes conservées d'une section, de la plus récente à la plus ancienne,
   * bornées aux `SECTION_VERSIONS_LIMIT` plus récentes.
   */
  listVersions(page: string, key: string): Promise<PageSectionVersion[]>;
}
