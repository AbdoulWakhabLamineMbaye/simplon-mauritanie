import type { RequestHandler } from "express";
import { ALLOWED_ORIGINS, env } from "../../config/index.js";
import { HttpError } from "./errorHandler.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// Routes qui agissent avec la session d'un membre de l'équipe : seul le back-office peut les appeler.
const BACKOFFICE_ONLY = /^\/api\/v1\/(?:admin|auth|me)(?:\/|$)/;

/**
 * Protection CSRF : un navigateur envoie toujours l'en-tête Origin sur une requête qui modifie des données.
 * Les routes du back-office n'acceptent que l'origine du back-office ; les formulaires publics, celles du site.
 * Les clients hors navigateur (curl, tests) n'envoient pas cet en-tête et n'ont pas de cookie à détourner.
 */
export const originCheck: RequestHandler = (req, _res, next) => {
  const origin = req.headers.origin;
  if (SAFE_METHODS.has(req.method) || origin === undefined) {
    next();
    return;
  }
  const allowed = BACKOFFICE_ONLY.test(req.originalUrl) ? origin === env.BACKOFFICE_URL : ALLOWED_ORIGINS.includes(origin);
  if (!allowed) throw new HttpError(403, "FORBIDDEN_ORIGIN", "Origine de la requête non autorisée.");
  next();
};
