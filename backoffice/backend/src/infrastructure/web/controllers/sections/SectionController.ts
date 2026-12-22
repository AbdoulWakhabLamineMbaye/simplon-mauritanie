import type { RequestHandler } from "express";
import type {
  GetPublicPageUseCase,
  GetSectionUseCase,
  ListPagesUseCase,
  ListSectionVersionsUseCase,
  SaveSectionUseCase,
} from "../../../../application/use-cases/sections/SectionUseCases.js";
import { sectionNotFound } from "../../../../domain/errors/DomainError.js";
import { findSection } from "../../../../domain/entities/sections/SectionCatalog.js";
import { ICON_NAMES } from "../../../../domain/entities/shared/icons.js";
import { can } from "../../../../domain/entities/users/Permissions.js";
import { withPublicMediaUrls } from "../../mediaUrls.js";
import { currentUser } from "../../middlewares/authenticate.js";
import { pageIdSchema, saveSectionSchema, sectionKeySchema } from "../../validators/sections/sectionSchemas.js";

export interface SectionUseCases {
  getPublicPage: GetPublicPageUseCase;
  listPages: ListPagesUseCase;
  getSection: GetSectionUseCase;
  saveSection: SaveSectionUseCase;
  listSectionVersions: ListSectionVersionsUseCase;
}

export class SectionController {
  private readonly useCases: SectionUseCases;

  constructor(useCases: SectionUseCases) {
    this.useCases = useCases;
  }

  /** Site public : `{ page, sections: { hero: {…}, about: {…} } }`, uniquement les sections publiées. */
  getPublicPage: RequestHandler = async (req, res) => {
    const page = await this.useCases.getPublicPage.execute(pageIdSchema.parse(req.params["page"]));
    res.json(withPublicMediaUrls(page));
  };

  /** Back-office : catalogue des pages et état de chaque section. `editable` reflète les droits de l'utilisateur. */
  listPages: RequestHandler = async (_req, res) => {
    const user = currentUser(res);
    const pages = await this.useCases.listPages.execute();
    res.json({
      pages: pages.map(({ page, sections }) => ({
        id: page.id,
        label: page.label,
        path: page.path,
        editable: can(user.role, page.permission),
        sections: sections.map(({ blueprint, stored }) => ({
          key: blueprint.key,
          label: blueprint.label,
          description: blueprint.description,
          status: stored?.status ?? null,
          updatedAt: stored?.updatedAt ?? null,
          updatedBy: stored?.updatedBy ?? null,
        })),
      })),
    });
  };

  /** Back-office : modèle de la section (pour construire le formulaire) et contenu enregistré. */
  getSection: RequestHandler = async (req, res) => {
    const user = currentUser(res);
    const { page, blueprint, stored } = await this.useCases.getSection.execute(
      pageIdSchema.parse(req.params["page"]),
      sectionKeySchema.parse(req.params["key"]),
    );
    res.json({
      section: {
        page: page.id,
        pageLabel: page.label,
        pagePath: page.path,
        key: blueprint.key,
        label: blueprint.label,
        description: blueprint.description,
        fields: blueprint.fields,
        editable: can(user.role, page.permission),
        content: withPublicMediaUrls(stored?.content ?? {}),
        status: stored?.status ?? "draft",
        updatedAt: stored?.updatedAt ?? null,
        updatedBy: stored?.updatedBy ?? null,
      },
      icons: ICON_NAMES,
    });
  };

  /** Back-office : versions précédentes de la section, avec leur contenu à restaurer. */
  listVersions: RequestHandler = async (req, res) => {
    const versions = await this.useCases.listSectionVersions.execute(
      pageIdSchema.parse(req.params["page"]),
      sectionKeySchema.parse(req.params["key"]),
    );
    res.json({
      versions: versions.map((version) => ({
        id: version.id,
        content: withPublicMediaUrls(version.content),
        status: version.status,
        updatedBy: version.updatedBy,
        createdAt: version.createdAt,
      })),
    });
  };

  saveSection: RequestHandler = async (req, res) => {
    const pageId = pageIdSchema.parse(req.params["page"]);
    const key = sectionKeySchema.parse(req.params["key"]);
    const found = findSection(pageId, key);
    if (!found) throw sectionNotFound();

    const input = saveSectionSchema(found.section).parse(req.body);
    const saved = await this.useCases.saveSection.execute(currentUser(res), pageId, key, input);
    res.json({
      section: {
        page: saved.page,
        key: saved.key,
        label: found.section.label,
        content: withPublicMediaUrls(saved.content),
        status: saved.status,
        updatedAt: saved.updatedAt,
        updatedBy: saved.updatedBy,
      },
    });
  };
}
