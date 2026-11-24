import { Router } from "express";
import type { ContentChangeBroadcaster } from "../infrastructure/web/live/ContentChangeBroadcaster.js";
import { HttpError } from "../infrastructure/web/middlewares/errorHandler.js";

export function createLiveRoutes(broadcaster: ContentChangeBroadcaster): Router {
  const router = Router();

  // Site public : flux d'événements (Server-Sent Events) qui signale chaque changement de contenu.
  router.get("/content-updates", (_req, res) => {
    if (!broadcaster.subscribe(res)) {
      throw new HttpError(503, "TOO_MANY_LISTENERS", "Trop de connexions ouvertes. Réessayez dans quelques instants.");
    }
  });

  return router;
}
