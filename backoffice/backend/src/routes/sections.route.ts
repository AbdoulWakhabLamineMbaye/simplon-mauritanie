import { Router } from "express";
import type { SectionController } from "../infrastructure/web/controllers/sections/SectionController.js";
import { publicCache } from "../infrastructure/web/middlewares/rateLimit.js";
import type { RouteGuards } from "./types.js";

/** Contenu des pages du site : lecture publique, édition section par section dans le back-office. */
export function createSectionRoutes(controller: SectionController, { requirePermission }: RouteGuards): Router {
  const router = Router();
  router.get("/pages/:page", publicCache, controller.getPublicPage);

  const admin = Router();
  // Les paramètres globaux et les pages légales exigent en plus « settings.manage » : vérifié par le cas d'usage.
  admin.use(requirePermission("content.edit"));
  admin.get("/", controller.listPages);
  admin.get("/:page/sections/:key", controller.getSection);
  admin.get("/:page/sections/:key/versions", controller.listVersions);
  admin.put("/:page/sections/:key", controller.saveSection);
  router.use("/admin/pages", admin);

  return router;
}
