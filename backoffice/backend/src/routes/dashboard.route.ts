import { Router } from "express";
import type { DashboardController } from "../infrastructure/web/controllers/dashboard/DashboardController.js";
import type { RouteGuards } from "./types.js";

export function createDashboardRoutes(
  dashboardController: DashboardController,
  { requireSession, requirePermission }: RouteGuards,
): Router {
  const router = Router();
  router.get("/admin/dashboard", requireSession, dashboardController.get);
  router.get(
    "/admin/dashboard/audience",
    requirePermission("audience.manage"),
    dashboardController.audience,
  );
  return router;
}
