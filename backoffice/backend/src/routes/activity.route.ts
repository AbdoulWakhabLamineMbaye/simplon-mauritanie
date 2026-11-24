import { Router } from "express";
import type { ActivityController } from "../infrastructure/web/controllers/activity/ActivityController.js";
import type { RouteGuards } from "./types.js";

/** Journal d'activité et des connexions : il sert à situer les responsabilités. */
export function createActivityRoutes(activityController: ActivityController, { requirePermission }: RouteGuards): Router {
  const router = Router();
  router.get("/admin/activity", requirePermission("audit.read"), activityController.list);
  router.get("/admin/activity/export", requirePermission("audit.read"), activityController.export);
  return router;
}
