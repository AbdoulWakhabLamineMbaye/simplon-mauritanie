import { Router } from "express";
import type { AuthController } from "../infrastructure/web/controllers/users/AuthController.js";
import type { GoogleAuthController } from "../infrastructure/web/controllers/users/GoogleAuthController.js";
import { limiter } from "../infrastructure/web/middlewares/rateLimit.js";

/** Connexion (mot de passe ou Google), déconnexion, session en cours, activation et réinitialisation. */
export function createAuthRoutes(
  authController: AuthController,
  googleController: GoogleAuthController,
  backofficeUrl: string,
): Router {
  const router = Router();

  // Freine les essais de mots de passe en série : 10 tentatives par adresse IP toutes les 15 minutes.
  const loginLimiter = limiter(10);
  // Même frein, compté à part, pour les liens envoyés par e-mail : il limite aussi les envois en série.
  const tokenLimiter = limiter(10);
  // Seul le retour de Google coûte (un appel à Google, un state signé exigé) : compteur propre,
  // plus large, et dépassement en redirection vers la connexion plutôt qu'en page JSON brute.
  const googleCallbackLimiter = limiter(30, 15, (res) =>
    res.redirect(`${backofficeUrl}/connexion?error=google-rate`),
  );

  router.get("/auth/session", authController.session);
  router.post("/auth/session/refresh", loginLimiter, authController.refresh);
  router.post("/auth/login", loginLimiter, authController.login);
  router.post("/auth/logout", authController.logout);
  router.get("/auth/google/login", googleController.login);
  router.get("/auth/google/callback", googleCallbackLimiter, googleController.callback);
  router.post("/auth/password/forgot", tokenLimiter, authController.forgotPassword);
  router.get("/auth/password/reset", tokenLimiter, authController.resetPasswordInfo);
  router.post("/auth/password/reset", tokenLimiter, authController.resetPassword);
  router.get("/auth/activation", tokenLimiter, authController.activation);
  router.post("/auth/activate", tokenLimiter, authController.activate);

  return router;
}
