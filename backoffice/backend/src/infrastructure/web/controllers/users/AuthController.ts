import type { RequestHandler } from "express";
import type { ActivateAccountUseCase } from "../../../../application/use-cases/users/ActivateAccountUseCase.js";
import type { GetSessionUserUseCase } from "../../../../application/use-cases/users/GetSessionUserUseCase.js";
import type { LoginUseCase } from "../../../../application/use-cases/users/LoginUseCase.js";
import type { LogoutUseCase } from "../../../../application/use-cases/users/LogoutUseCase.js";
import type { RefreshSessionUseCase } from "../../../../application/use-cases/users/RefreshSessionUseCase.js";
import type { RequestPasswordResetUseCase } from "../../../../application/use-cases/users/RequestPasswordResetUseCase.js";
import type { ResetPasswordUseCase } from "../../../../application/use-cases/users/ResetPasswordUseCase.js";
import { invalidActivationToken, invalidResetToken } from "../../../../domain/errors/DomainError.js";
import { clearSessionCookie, readSessionToken, setSessionCookie } from "../../sessionCookie.js";
import { toSessionUserView } from "../../userView.js";
import {
  activateAccountSchema,
  activationTokenSchema,
  forgotPasswordSchema,
  loginSchema,
  refreshSessionSchema,
  resetPasswordSchema,
} from "../../validators/users/userSchemas.js";

export class AuthController {
  private readonly loginUseCase: LoginUseCase;
  private readonly logoutUseCase: LogoutUseCase;
  private readonly getSessionUser: GetSessionUserUseCase;
  private readonly requestPasswordReset: RequestPasswordResetUseCase;
  private readonly resetPasswordUseCase: ResetPasswordUseCase;
  private readonly activateAccount: ActivateAccountUseCase;
  private readonly refreshSession: RefreshSessionUseCase;
  private readonly googleLoginEnabled: boolean;

  constructor(useCases: {
    login: LoginUseCase;
    logout: LogoutUseCase;
    getSessionUser: GetSessionUserUseCase;
    requestPasswordReset: RequestPasswordResetUseCase;
    resetPassword: ResetPasswordUseCase;
    activateAccount: ActivateAccountUseCase;
    refreshSession: RefreshSessionUseCase;
    googleLoginEnabled: boolean;
  }) {
    this.loginUseCase = useCases.login;
    this.logoutUseCase = useCases.logout;
    this.getSessionUser = useCases.getSessionUser;
    this.requestPasswordReset = useCases.requestPasswordReset;
    this.resetPasswordUseCase = useCases.resetPassword;
    this.activateAccount = useCases.activateAccount;
    this.refreshSession = useCases.refreshSession;
    this.googleLoginEnabled = useCases.googleLoginEnabled;
  }

  session: RequestHandler = async (req, res) => {
    const session = await this.getSessionUser.findSession(readSessionToken(req));
    res.json({
      user: session ? toSessionUserView(session.user) : null,
      expiresAt: session?.expiresAt ?? null,
      googleLoginEnabled: this.googleLoginEnabled,
    });
  };

  // Reconnexion avant expiration : le mot de passe est revérifié et la session prolongée, sans quitter la page.
  refresh: RequestHandler = async (req, res) => {
    const { password } = refreshSessionSchema.parse(req.body);
    const { expiresAt } = await this.refreshSession.execute(readSessionToken(req), password);
    res.json({ expiresAt });
  };

  login: RequestHandler = async (req, res) => {
    const { user, token, expiresAt } = await this.loginUseCase.execute(loginSchema.parse(req.body));
    setSessionCookie(res, token, expiresAt);
    // La connexion est inscrite au journal d'activité (voir recordActivity).
    res.locals.user = user;
    res.json({ user: toSessionUserView(user), expiresAt });
  };

  forgotPassword: RequestHandler = async (req, res) => {
    await this.requestPasswordReset.execute(forgotPasswordSchema.parse(req.body).email);
    res.status(204).end();
  };

  resetPassword: RequestHandler = async (req, res) => {
    await this.resetPasswordUseCase.execute(resetPasswordSchema.parse(req.body));
    res.status(204).end();
  };

  // Expiration du lien de réinitialisation : sert à avertir avant la coupure, sans connaître le compte.
  resetPasswordInfo: RequestHandler = async (req, res) => {
    const expiresAt = await this.resetPasswordUseCase.findPendingExpiresAt(
      activationTokenSchema.parse(req.query.token),
    );
    if (!expiresAt) throw invalidResetToken();
    res.json({ expiresAt });
  };

  // Accueille la personne sur la page d'activation : son prénom, son e-mail et l'expiration du lien, ou une erreur si le lien a expiré.
  activation: RequestHandler = async (req, res) => {
    const pending = await this.activateAccount.findPending(activationTokenSchema.parse(req.query.token));
    if (!pending) throw invalidActivationToken();
    res.json({ email: pending.user.email, firstName: pending.user.firstName, expiresAt: pending.expiresAt });
  };

  activate: RequestHandler = async (req, res) => {
    const { user, token, expiresAt } = await this.activateAccount.execute(activateAccountSchema.parse(req.body));
    setSessionCookie(res, token, expiresAt);
    // L'activation est inscrite au journal d'activité au nom de la personne qui vient d'activer son compte.
    res.locals.user = user;
    res.json({ user: toSessionUserView(user), expiresAt });
  };

  logout: RequestHandler = async (req, res) => {
    const token = readSessionToken(req);
    // Lue avant la fermeture de la session : la déconnexion est inscrite au journal au nom de son auteur.
    const user = await this.getSessionUser.execute(token);
    if (user) res.locals.user = user;
    await this.logoutUseCase.execute(token);
    clearSessionCookie(res);
    res.status(204).end();
  };
}
