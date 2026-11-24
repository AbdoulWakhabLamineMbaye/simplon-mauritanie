import { Router } from "express";
import type { NotificationController } from "../infrastructure/web/controllers/notifications/NotificationController.js";
import type { RouteGuards } from "./types.js";

/** Notifications du back-office (la cloche) : chacun ne voit que les siennes. */
export function createNotificationRoutes(
  notificationController: NotificationController,
  { requireSession }: RouteGuards,
): Router {
  const admin = Router();
  admin.use(requireSession);
  admin.get("/", notificationController.list);
  admin.post("/read-all", notificationController.markAllRead);
  admin.patch("/:id/read", notificationController.markRead);

  const router = Router();
  router.use("/admin/notifications", admin);
  return router;
}
