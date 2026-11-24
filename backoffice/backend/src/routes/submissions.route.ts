import express, { Router } from "express";
import { MAX_ATTACHMENT_BYTES } from "../domain/entities/media/Attachment.js";
import type { SubmissionController } from "../infrastructure/web/controllers/submissions/SubmissionController.js";
import { limiter } from "../infrastructure/web/middlewares/rateLimit.js";
import type { RouteGuards } from "./types.js";

/** Formulaires publics et traitement des demandes reçues. */
export function createSubmissionRoutes(controller: SubmissionController, { requirePermission }: RouteGuards): Router {
  const router = Router();

  // Site public : freinés par adresse IP (envois en série, robots), en plus du piège à robots et du captcha.
  router.post(
    "/forms/attachments",
    limiter(20),
    express.raw({ type: "application/pdf", limit: MAX_ATTACHMENT_BYTES }),
    controller.uploadAttachment,
  );
  router.post("/forms/:form", limiter(10), controller.submit);

  // Back-office : les demandes contiennent des données personnelles.
  const admin = Router();
  admin.use(requirePermission("inbox.manage"));
  admin.get("/meta", controller.meta);
  admin.get("/stats", controller.stats);
  admin.get("/export", controller.export);
  admin.post("/trash", controller.trash);
  admin.get("/", controller.list);
  admin.get("/:id", controller.get);
  admin.patch("/:id", controller.update);
  admin.post("/:id/restore", controller.restore);
  admin.delete("/:id", controller.delete);
  admin.get("/:id/attachments/:attachmentId", controller.downloadAttachment);
  router.use("/admin/submissions", admin);

  return router;
}
