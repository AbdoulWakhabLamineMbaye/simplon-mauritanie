import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { CookieOptions, RequestHandler } from "express";
import type { LoginWithGoogleUseCase } from "../../../../application/use-cases/users/LoginWithGoogleUseCase.js";
import { DomainError } from "../../../../domain/errors/DomainError.js";
import { ALLOWED_EMAIL_DOMAIN } from "../../../../domain/entities/users/User.js";
import type { GoogleOAuthClient } from "../../../../domain/services/security/GoogleOAuth.js";
import { logger } from "../../../../utils/logger.js";
import { readCookie, setSessionCookie } from "../../sessionCookie.js";

export interface GoogleOAuthConfig {
  clientId?: string | undefined;
  clientSecret?: string | undefined;
  publicUrl: string;
  backofficeUrl: string;
  secureCookies: boolean;
}

const STATE_COOKIE_NAME = "smr_google_oauth";
const STATE_TTL_MS = 10 * 60 * 1000;
const AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth";

interface OAuthStatePayload {
  state: string;
  nonce: string;
  redirect: string;
  exp: number;
}

/** Page interne à rouvrir après la connexion Google (même garde que le front : jamais d'URL externe). */
function safeRedirect(value: unknown): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value === "/connexion" ||
    value.startsWith("/connexion?") ||
    value.startsWith("/connexion/") ||
    value.startsWith("/connexion#")
  ) {
    return "/";
  }
  return value;
}

/**
 * Connexion Google (OAuth) : redirection vers Google, puis retour sur le callback qui échange
 * le code, vérifie l'id-token via le cas d'usage et n'ouvre une session que pour un compte
 * existant de l'organisation. En cas d'échec, retour à la connexion avec un motif générique.
 */
export class GoogleAuthController {
  private readonly loginWithGoogle: LoginWithGoogleUseCase;
  private readonly oauthClient: GoogleOAuthClient;
  private readonly config: GoogleOAuthConfig;

  constructor(
    loginWithGoogle: LoginWithGoogleUseCase,
    oauthClient: GoogleOAuthClient,
    config: GoogleOAuthConfig,
  ) {
    this.loginWithGoogle = loginWithGoogle;
    this.oauthClient = oauthClient;
    this.config = config;
  }

  private get configured(): boolean {
    return Boolean(this.config.clientId && this.config.clientSecret);
  }

  private get redirectUri(): string {
    return `${this.config.publicUrl}/api/v1/auth/google/callback`;
  }

  private get stateCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.config.secureCookies,
      sameSite: "lax",
      path: "/api/v1/auth/google",
      maxAge: STATE_TTL_MS,
    };
  }

  private fail(res: Parameters<RequestHandler>[1], kind: "google" | "google-account" | "google-unavailable"): void {
    res.clearCookie(STATE_COOKIE_NAME, this.stateCookieOptions);
    res.redirect(`${this.config.backofficeUrl}/connexion?error=${kind}`);
  }

  private signState(secret: string, payload: OAuthStatePayload): string {
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const signature = createHmac("sha256", secret).update(body).digest("base64url");
    return `${body}.${signature}`;
  }

  private readState(secret: string, value: string | undefined): OAuthStatePayload | null {
    if (!value) return null;
    const [body, signature, ...rest] = value.split(".");
    if (!body || !signature || rest.length > 0) return null;
    const expected = createHmac("sha256", secret).update(body).digest();
    const provided = Buffer.from(signature, "base64url");
    if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return null;
    try {
      const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as OAuthStatePayload;
      return payload.exp > Date.now() ? payload : null;
    } catch {
      return null;
    }
  }

  login: RequestHandler = async (req, res) => {
    const clientId = this.config.clientId;
    const secret = this.config.clientSecret;
    if (!this.configured || !clientId || !secret) return this.fail(res, "google-unavailable");

    const payload: OAuthStatePayload = {
      state: randomBytes(32).toString("base64url"),
      nonce: randomBytes(32).toString("base64url"),
      redirect: safeRedirect(req.query["redirect"]),
      exp: Date.now() + STATE_TTL_MS,
    };
    res.cookie(STATE_COOKIE_NAME, this.signState(secret, payload), this.stateCookieOptions);

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: this.redirectUri,
      response_type: "code",
      scope: "openid email",
      state: payload.state,
      nonce: payload.nonce,
      hd: ALLOWED_EMAIL_DOMAIN,
      prompt: "select_account",
    });
    res.redirect(`${AUTHORIZATION_URL}?${params.toString()}`);
  };

  callback: RequestHandler = async (req, res) => {
    const secret = this.config.clientSecret;
    if (!this.configured || !secret) return this.fail(res, "google-unavailable");

    const code = typeof req.query["code"] === "string" ? req.query["code"] : undefined;
    const state = typeof req.query["state"] === "string" ? req.query["state"] : undefined;
    const payload = this.readState(secret, readCookie(req, STATE_COOKIE_NAME));
    if (!code || !payload || payload.state !== state) return this.fail(res, "google");

    try {
      // Dans le try : une panne de l'échange (googleLoginUnavailable) doit aussi revenir à la connexion.
      const idToken = await this.oauthClient.exchangeCode(code, this.redirectUri);
      if (!idToken) return this.fail(res, "google");
      const { user, token, expiresAt } = await this.loginWithGoogle.execute(idToken, payload.nonce);
      res.locals["user"] = user;
      res.clearCookie(STATE_COOKIE_NAME, this.stateCookieOptions);
      setSessionCookie(res, token, expiresAt);
      res.redirect(`${this.config.backofficeUrl}${payload.redirect}`);
    } catch (cause) {
      if (cause instanceof DomainError && cause.code === "GOOGLE_ACCOUNT_NOT_ALLOWED") {
        return this.fail(res, "google-account");
      }
      if (cause instanceof DomainError && cause.code === "GOOGLE_LOGIN_UNAVAILABLE") {
        return this.fail(res, "google-unavailable");
      }
      logger.error("Connexion Google refusée :", cause);
      return this.fail(res, "google");
    }
  };
}
