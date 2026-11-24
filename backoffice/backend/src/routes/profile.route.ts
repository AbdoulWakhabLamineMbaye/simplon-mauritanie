import { Router } from "express";
import type { ProfileController } from "../infrastructure/web/controllers/users/ProfileController.js";
import type { RouteGuards } from "./types.js";

/** Profil de l'utilisateur connecté, quel que soit son rôle. */
export function createProfileRoutes(profileController: ProfileController, { requireSession }: RouteGuards): Router {
  const router = Router();
  router.get("/me", requireSession, profileController.get);
  router.patch("/me", requireSession, profileController.update);
  router.post("/me/password", requireSession, profileController.changePassword);
  return router;
}
