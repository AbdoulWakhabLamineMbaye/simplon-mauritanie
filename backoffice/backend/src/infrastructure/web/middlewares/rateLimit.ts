import type { RequestHandler, Response } from "express";
import { rateLimit } from "express-rate-limit";
import { HttpError } from "./errorHandler.js";

/**
 * Limite le nombre de requêtes par adresse IP sur une fenêtre de temps. Chaque appel crée un compteur
 * distinct : les formulaires, la connexion et la réinitialisation sont freinés séparément.
 */
export function limiter(
  limit: number,
  windowMinutes = 15,
  onLimitReached?: ((res: Response) => void) | undefined,
): RequestHandler {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, res, next) => {
      // Navigations de page (callback Google) : redirection propre plutôt que le JSON du 429.
      if (onLimitReached) {
        onLimitReached(res);
        return;
      }
      // Le limiter vient de poser Retry-After (secondes restantes) : en déduire le délai à indiquer.
      const retryAfterSeconds = Number(res.getHeader("Retry-After"));
      const waitMinutes = retryAfterSeconds > 0
        ? Math.max(1, Math.ceil(retryAfterSeconds / 60))
        : windowMinutes;
      next(
        new HttpError(
          429,
          "TOO_MANY_REQUESTS",
          `Trop de tentatives. Réessayez dans environ ${waitMinutes} minute${waitMinutes > 1 ? "s" : ""}.`,
        ),
      );
    },
  });
}

/**
 * Lectures publiques : courte mise en cache par le navigateur et les proxys. Les contenus changent rarement ;
 * le site est de toute façon prévenu en direct d'un changement (voir live.route.ts).
 */
export const publicCache: RequestHandler = (req, res, next) => {
  if (req.method === "GET") res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
  next();
};

/** Réponses du back-office : jamais en cache (données personnelles, contenus en cours de rédaction). */
export const noStore: RequestHandler = (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
};
