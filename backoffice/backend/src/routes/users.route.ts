import { Router } from "express";
import type { UserController } from "../infrastructure/web/controllers/users/UserController.js";
import type { RouteGuards } from "./types.js";

/** Comptes de l'équipe : réservés aux administrateurs (les règles par rôle sont dans les cas d'usage). */
export function createUserRoutes(userController: UserController, { requirePermission }: RouteGuards): Router {
  const admin = Router();
  admin.use(requirePermission("users.manage"));
  admin.get("/", userController.list);
  admin.post("/", userController.create);
  admin.get("/:id", userController.get);
  admin.patch("/:id", userController.update);
  admin.post("/:id/invitation", userController.resendInvitation);
  admin.delete("/:id", userController.delete);

  const router = Router();
  router.use("/admin/users", admin);
  return router;
}
