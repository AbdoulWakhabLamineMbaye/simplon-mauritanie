import express, { Router } from "express";
import { MAX_DOCUMENT_BYTES } from "../domain/entities/media/Document.js";
import { MAX_IMAGE_BYTES } from "../domain/entities/media/Image.js";
import { MAX_VIDEO_BYTES } from "../domain/entities/media/Video.js";
import type { UploadController } from "../infrastructure/web/controllers/media/UploadController.js";
import type { RouteGuards } from "./types.js";

/** Envoi des images, des documents PDF et des vidéos utilisés dans les contenus du site. */
export function createMediaRoutes(uploadController: UploadController, { requirePermission }: RouteGuards): Router {
  const router = Router();
  const editor = requirePermission("content.edit");

  // Le corps de la requête est le fichier lui-même, avec son type dans Content-Type.
  router.post(
    "/admin/uploads/images",
    editor,
    express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: MAX_IMAGE_BYTES }),
    uploadController.image,
  );
  router.post(
    "/admin/uploads/documents",
    editor,
    express.raw({ type: "application/pdf", limit: MAX_DOCUMENT_BYTES }),
    uploadController.document,
  );
  router.post(
    "/admin/uploads/videos",
    editor,
    express.raw({ type: ["video/mp4", "video/webm"], limit: MAX_VIDEO_BYTES }),
    uploadController.video,
  );

  return router;
}
