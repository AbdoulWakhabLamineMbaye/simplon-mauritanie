import { Router } from "express";
import type { Permission } from "../domain/entities/users/Permissions.js";
import type { ContentController } from "../infrastructure/web/controllers/content/ContentController.js";
import type { TrainingCategoryController } from "../infrastructure/web/controllers/content/TrainingCategoryController.js";
import { publicCache } from "../infrastructure/web/middlewares/rateLimit.js";
import type { RouteGuards } from "./types.js";

export interface ContentRouteOptions {
  /** Segment d'adresse : « trainings » donne /trainings (public) et /admin/trainings (back-office). */
  path: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- le routeur ne dépend pas des champs de la collection
  controller: ContentController<any, any>;
  /** Pages de détail publiques par adresse lisible (/trainings/:slug). */
  slugged: boolean;
  /** Permission de rédaction et de suppression (contenus par défaut ; paramètres pour les pop-up). */
  editPermission?: Permission;
  deletePermission?: Permission;
}

/**
 * Routes d'une collection publiable, identiques pour toutes : lecture publique des éléments publiés,
 * gestion complète dans le back-office. Les éditeurs rédigent et publient ; seuls les administrateurs suppriment.
 */
export function createContentRoutes(options: ContentRouteOptions, { requirePermission }: RouteGuards): Router {
  const { path, controller, slugged, editPermission = "content.edit", deletePermission = "content.delete" } = options;
  const router = Router();

  router.get(`/${path}`, publicCache, controller.listPublished);
  if (slugged) router.get(`/${path}/:slug`, publicCache, controller.getPublished);

  const admin = Router();
  admin.use(requirePermission(editPermission));
  admin.get("/", controller.list);
  admin.post("/", controller.create);
  admin.get("/:id", controller.get);
  admin.patch("/:id", controller.update);
  admin.delete("/:id", requirePermission(deletePermission), controller.delete);
  router.use(`/admin/${path}`, admin);

  return router;
}

export function createTrainingCategoryRoutes(controller: TrainingCategoryController, { requirePermission }: RouteGuards): Router {
  const router = Router();
  router.get("/training-categories", publicCache, controller.listPublic);

  const admin = Router();
  admin.use(requirePermission("content.edit"));
  admin.get("/", controller.list);
  admin.post("/", controller.create);
  admin.patch("/:id", controller.update);
  admin.delete("/:id", requirePermission("content.delete"), controller.delete);
  router.use("/admin/training-categories", admin);

  return router;
}
