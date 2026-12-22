import { forbiddenAction, pageNotFound, sectionNotFound } from "../../../domain/errors/DomainError.js";
import type {
  PageSection,
  PageSectionVersion,
  SectionContent,
} from "../../../domain/entities/sections/PageSection.js";
import {
  findPage,
  findSection,
  PAGE_BLUEPRINTS,
  type PageBlueprint,
  type SectionBlueprint,
} from "../../../domain/entities/sections/SectionCatalog.js";
import type { PublicationStatus } from "../../../domain/entities/shared/Publication.js";
import { can } from "../../../domain/entities/users/Permissions.js";
import type { User } from "../../../domain/entities/users/User.js";
import type { PageSectionRepository } from "../../../domain/repositories/sections/PageSectionRepository.js";

/** Contenu publié d'une page, tel que le site vitrine l'affiche : une entrée par section visible. */
export interface PublicPage {
  page: string;
  sections: Record<string, SectionContent>;
}

/** Site public : sections publiées d'une page. Une section absente ou masquée n'apparaît pas. */
export class GetPublicPageUseCase {
  private readonly sections: PageSectionRepository;

  constructor(sections: PageSectionRepository) {
    this.sections = sections;
  }

  async execute(pageId: string): Promise<PublicPage> {
    const page = findPage(pageId);
    if (!page) throw pageNotFound();

    const known = new Set(page.sections.map((section) => section.key));
    const stored = await this.sections.findByPage(page.id);
    const sections: Record<string, SectionContent> = {};
    for (const section of stored) {
      if (section.status === "published" && known.has(section.key)) sections[section.key] = section.content;
    }
    return { page: page.id, sections };
  }
}

/** Section du catalogue avec son état enregistré, pour le back-office. */
export interface SectionOverview {
  blueprint: SectionBlueprint;
  stored: PageSection | null;
}

export interface PageOverview {
  page: PageBlueprint;
  sections: SectionOverview[];
}

/** Back-office : toutes les pages et leurs sections, avec l'état de chacune (publiée, masquée, jamais saisie). */
export class ListPagesUseCase {
  private readonly sections: PageSectionRepository;

  constructor(sections: PageSectionRepository) {
    this.sections = sections;
  }

  async execute(): Promise<PageOverview[]> {
    const stored = await this.sections.findAll();
    const byId = new Map(stored.map((section) => [`${section.page}.${section.key}`, section]));
    return PAGE_BLUEPRINTS.map((page) => ({
      page,
      sections: page.sections.map((blueprint) => ({
        blueprint,
        stored: byId.get(`${page.id}.${blueprint.key}`) ?? null,
      })),
    }));
  }
}

export class GetSectionUseCase {
  private readonly sections: PageSectionRepository;

  constructor(sections: PageSectionRepository) {
    this.sections = sections;
  }

  async execute(pageId: string, key: string): Promise<SectionOverview & { page: PageBlueprint }> {
    const found = findSection(pageId, key);
    if (!found) throw sectionNotFound();
    return { page: found.page, blueprint: found.section, stored: await this.sections.find(pageId, key) };
  }
}

/** Back-office : versions précédentes conservées d'une section, de la plus récente à la plus ancienne. */
export class ListSectionVersionsUseCase {
  private readonly sections: PageSectionRepository;

  constructor(sections: PageSectionRepository) {
    this.sections = sections;
  }

  async execute(pageId: string, key: string): Promise<PageSectionVersion[]> {
    const found = findSection(pageId, key);
    if (!found) throw sectionNotFound();
    return this.sections.listVersions(pageId, key);
  }
}

export interface SaveSectionInput {
  content: SectionContent;
  status: PublicationStatus;
}

/**
 * Enregistre le contenu d'une section. Le contenu a été validé contre le modèle de la section par la couche
 * web ; ce cas d'usage vérifie que la section existe et que le rôle de l'utilisateur couvre la page.
 */
export class SaveSectionUseCase {
  private readonly sections: PageSectionRepository;

  constructor(sections: PageSectionRepository) {
    this.sections = sections;
  }

  async execute(actor: User, pageId: string, key: string, input: SaveSectionInput): Promise<PageSection> {
    const found = findSection(pageId, key);
    if (!found) throw sectionNotFound();
    if (!can(actor.role, found.page.permission)) throw forbiddenAction();

    return this.sections.save({
      page: pageId,
      key,
      content: input.content,
      status: input.status,
      updatedById: actor.id,
    });
  }
}
