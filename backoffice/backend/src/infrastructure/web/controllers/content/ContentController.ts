import type { RequestHandler } from "express";
import type { z } from "zod";
import type { ContentInput, ContentPatch } from "../../../../application/use-cases/content/ContentUseCases.js";
import type { Publication } from "../../../../domain/entities/shared/Publication.js";
import type { User } from "../../../../domain/entities/users/User.js";
import { withPublicMediaUrls } from "../../mediaUrls.js";
import { currentUser } from "../../middlewares/authenticate.js";
import { contentIdSchema, contentSlugSchema } from "../../validators/content/contentSchemas.js";

/** Cas d'usage dont le contrôleur a besoin ; `listPublished` peut appliquer une règle propre (offres en cours…). */
export interface ContentControllerUseCases<F, T> {
  list: { execute(): Promise<T[]> };
  listPublished: { execute(): Promise<T[]> };
  get: { execute(id: string): Promise<T> };
  getPublishedBySlug?: { execute(slug: string): Promise<T> };
  create: { execute(actor: User, input: ContentInput<F>): Promise<T> };
  update: { execute(actor: User, id: string, input: ContentPatch<F>): Promise<T> };
  delete: { execute(id: string): Promise<void> };
}

export interface ContentControllerConfig<F, T> {
  useCases: ContentControllerUseCases<F, T>;
  /** Clés des réponses du back-office : `{ trainings: [...] }`, `{ training: {...} }`. */
  names: { one: string; many: string };
  schemas: { create: z.ZodType<ContentInput<F>>; update: z.ZodType<ContentPatch<F>> };
}

// Champs réservés au back-office : le site public n'affiche jamais qui a créé ou publié un contenu.
const ADMIN_ONLY = ["status", "publishedBy", "createdBy", "createdAt", "updatedAt"] as const;

/** Vue du site public : les champs du contenu, son adresse et sa date de publication. */
export function toPublicView<T extends object>(item: T): Record<string, unknown> {
  const view = { ...item } as Record<string, unknown>;
  for (const key of ADMIN_ONLY) delete view[key];
  return withPublicMediaUrls(view);
}

/** Vue du back-office : tout, y compris le statut et l'identité des auteurs. */
export function toAdminView<T extends Publication>(item: T): Record<string, unknown> {
  return withPublicMediaUrls({ ...item } as Record<string, unknown>);
}

/**
 * Contrôleur commun à toutes les collections publiables. Chaque collection l'instancie avec ses cas d'usage
 * et ses schémas (voir main.ts) : aucune collection n'écrit son propre contrôleur CRUD.
 */
export class ContentController<F, T extends Publication> {
  private readonly config: ContentControllerConfig<F, T>;

  constructor(config: ContentControllerConfig<F, T>) {
    this.config = config;
  }

  listPublished: RequestHandler = async (_req, res) => {
    const items = await this.config.useCases.listPublished.execute();
    res.json(items.map(toPublicView));
  };

  getPublished: RequestHandler = async (req, res) => {
    const getBySlug = this.config.useCases.getPublishedBySlug;
    if (!getBySlug) {
      res.status(404).json({ error: { code: "NOT_FOUND", message: "Cette adresse n'existe pas sur le serveur." } });
      return;
    }
    res.json(toPublicView(await getBySlug.execute(contentSlugSchema.parse(req.params["slug"]))));
  };

  list: RequestHandler = async (_req, res) => {
    const items = await this.config.useCases.list.execute();
    res.json({ [this.config.names.many]: items.map(toAdminView) });
  };

  get: RequestHandler = async (req, res) => {
    const item = await this.config.useCases.get.execute(contentIdSchema.parse(req.params["id"]));
    res.json({ [this.config.names.one]: toAdminView(item) });
  };

  create: RequestHandler = async (req, res) => {
    const input = this.config.schemas.create.parse(req.body);
    const item = await this.config.useCases.create.execute(currentUser(res), input);
    res.status(201).json({ [this.config.names.one]: toAdminView(item) });
  };

  update: RequestHandler = async (req, res) => {
    const id = contentIdSchema.parse(req.params["id"]);
    const item = await this.config.useCases.update.execute(currentUser(res), id, this.config.schemas.update.parse(req.body));
    res.json({ [this.config.names.one]: toAdminView(item) });
  };

  delete: RequestHandler = async (req, res) => {
    await this.config.useCases.delete.execute(contentIdSchema.parse(req.params["id"]));
    res.status(204).end();
  };
}
