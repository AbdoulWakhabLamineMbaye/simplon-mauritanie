import { Router } from "express";
import type { DashboardController } from "../infrastructure/web/controllers/dashboard/DashboardController.js";
import type { RouteGuards } from "./types.js";

export function createDashboardRoutes(dashboardController: DashboardController, { requireSession }: RouteGuards): Router {
  const router = Router();
  router.get("/admin/dashboard", requireSession, dashboardController.get);
  return router;
}
