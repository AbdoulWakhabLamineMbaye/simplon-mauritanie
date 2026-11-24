import type { RequestHandler } from "express";
import type { TrainingCategoryUseCases } from "../../../../application/use-cases/content/TrainingCategoryUseCases.js";
import { contentIdSchema, trainingCategorySchemas } from "../../validators/content/contentSchemas.js";

export class TrainingCategoryController {
  private readonly useCases: TrainingCategoryUseCases;

  constructor(useCases: TrainingCategoryUseCases) {
    this.useCases = useCases;
  }

  /** Site public : les catégories servent de filtre sur la page « Formations ». */
  listPublic: RequestHandler = async (_req, res) => {
    const categories = await this.useCases.list();
    res.json(categories.map(({ id, name, slug, description, displayOrder }) => ({ id, name, slug, description, displayOrder })));
  };

  list: RequestHandler = async (_req, res) => {
    res.json({ categories: await this.useCases.list() });
  };

  create: RequestHandler = async (req, res) => {
    const category = await this.useCases.create(trainingCategorySchemas.create.parse(req.body));
    res.status(201).json({ category });
  };

  update: RequestHandler = async (req, res) => {
    const id = contentIdSchema.parse(req.params["id"]);
    res.json({ category: await this.useCases.update(id, trainingCategorySchemas.update.parse(req.body)) });
  };

  delete: RequestHandler = async (req, res) => {
    await this.useCases.delete(contentIdSchema.parse(req.params["id"]));
    res.status(204).end();
  };
}
