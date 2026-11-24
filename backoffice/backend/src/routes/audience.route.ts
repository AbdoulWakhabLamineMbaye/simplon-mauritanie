import { Router } from "express";
import type { ConsentController } from "../infrastructure/web/controllers/consents/ConsentController.js";
import type { NewsletterController } from "../infrastructure/web/controllers/newsletter/NewsletterController.js";
import { limiter } from "../infrastructure/web/middlewares/rateLimit.js";
import type { RouteGuards } from "./types.js";

/** Newsletter et consentements aux cookies. */
export function createAudienceRoutes(
  newsletter: NewsletterController,
  consents: ConsentController,
  { requirePermission }: RouteGuards,
): Router {
  const router = Router();

  // Site public.
  router.post("/newsletter/subscriptions", limiter(10), newsletter.subscribe);
  router.post("/newsletter/unsubscribe", limiter(10), newsletter.unsubscribe);
  router.post("/consents", limiter(30), consents.record);

  // Back-office : la liste des inscrits contient des adresses e-mail.
  const subscribers = Router();
  subscribers.use(requirePermission("audience.manage"));
  subscribers.get("/", newsletter.list);
  subscribers.get("/export", newsletter.export);
  subscribers.patch("/:id", newsletter.update);
  subscribers.delete("/:id", newsletter.delete);
  router.use("/admin/newsletter/subscribers", subscribers);

  router.get("/admin/consents", requirePermission("audience.manage"), consents.list);
  router.get("/admin/consents/stats", requirePermission("audience.manage"), consents.stats);

  return router;
}
