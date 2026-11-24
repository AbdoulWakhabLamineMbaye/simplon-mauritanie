import type { RequestHandler } from "express";
import type { ContentChangeBroadcaster } from "../live/ContentChangeBroadcaster.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// Rubriques du back-office qui ne changent rien à ce qu'affiche le site (demandes, audience, comptes…).
const NOT_PUBLIC = /^\/admin\/(?:submissions|newsletter|consents|users|notifications|activity|uploads|dashboard)(?:\/|$)/;

// Toute modification réussie faite depuis l'administration est annoncée aux navigateurs ouverts sur le site.
export function notifyContentChange(broadcaster: ContentChangeBroadcaster): RequestHandler {
  return (req, res, next) => {
    if (!SAFE_METHODS.has(req.method) && req.path.startsWith("/admin/") && !NOT_PUBLIC.test(req.path)) {
      res.on("finish", () => {
        if (res.statusCode >= 200 && res.statusCode < 300) broadcaster.notify();
      });
    }
    next();
  };
}
