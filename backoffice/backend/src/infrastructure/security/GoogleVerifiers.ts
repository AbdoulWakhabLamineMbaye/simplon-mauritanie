import { constants, createPublicKey, verify as verifySignature } from "node:crypto";
import { googleLoginUnavailable } from "../../domain/errors/DomainError.js";
import type {
  GoogleIdTokenVerifier,
  GoogleIdentity,
  GoogleOAuthClient,
} from "../../domain/services/security/GoogleOAuth.js";
import { logger } from "../../utils/logger.js";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const CERTS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const GOOGLE_ISSUERS = new Set(["https://accounts.google.com", "accounts.google.com"]);

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

/** Clé publique Google telle que servie par le JWKS (sous-ensemble utile ici). */
interface GoogleJwk {
  kid?: string | undefined;
  kty?: string | undefined;
  n?: string | undefined;
  e?: string | undefined;
}

function decodeJsonPart(part: string): Record<string, unknown> | null {
  try {
    return asRecord(JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as unknown);
  } catch {
    return null;
  }
}

/** Aucun client Google configuré : l'échange et la vérification échouent proprement. */
export class DisabledGoogleOAuthClient implements GoogleOAuthClient {
  async exchangeCode(): Promise<string | null> {
    return null;
  }
}

export class DisabledGoogleIdTokenVerifier implements GoogleIdTokenVerifier {
  async verify(): Promise<GoogleIdentity | null> {
    return null;
  }
}

/** Échange du code d'autorisation contre l'id-token auprès de Google. */
export class HttpGoogleOAuthClient implements GoogleOAuthClient {
  private readonly clientId: string;
  private readonly clientSecret: string;

  constructor(clientId: string, clientSecret: string) {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
  }

  async exchangeCode(code: string, redirectUri: string): Promise<string | null> {
    let response: Response;
    try {
      response = await fetch(TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: this.clientId,
          client_secret: this.clientSecret,
          code,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
        }),
        signal: AbortSignal.timeout(5000),
      });
    } catch (cause) {
      logger.error("Échange du code Google impossible :", cause);
      throw googleLoginUnavailable();
    }
    // 4xx = code refusé (expiré, déjà utilisé…) ; 5xx ou réponse illisible = panne de l'échange.
    // Dans les deux cas on laisse une trace (statut et motif Google, jamais le code ni les jetons).
    if (!response.ok) {
      const failure = asRecord((await response.json().catch(() => null)) as unknown);
      const reason = typeof failure?.["error"] === "string" ? `: ${failure["error"]}` : "";
      logger.error(`Échange du code Google refusé (HTTP ${response.status})${reason}`);
      if (response.status >= 500) throw googleLoginUnavailable();
      return null;
    }
    const result = asRecord((await response.json().catch(() => null)) as unknown);
    const idToken = result?.["id_token"];
    if (typeof idToken !== "string") {
      logger.error("Échange du code Google : réponse sans id-token.");
      throw googleLoginUnavailable();
    }
    return idToken;
  }
}

/**
 * Vérification des id-tokens Google : signature RS256 avec les clés publiques de Google
 * (mises en cache selon leur `Cache-Control`, rechargées si un `kid` est inconnu),
 * audience = notre client_id, émetteur, dates, e-mail vérifié et nonce éventuel.
 */
export class GoogleJwksIdTokenVerifier implements GoogleIdTokenVerifier {
  private readonly clientId: string;
  private cache: { keys: GoogleJwk[]; expiresAt: number } | null = null;

  constructor(clientId: string) {
    this.clientId = clientId;
  }

  async verify(idToken: string, expectedNonce?: string | undefined): Promise<GoogleIdentity | null> {
    try {
      const parts = idToken.split(".");
      if (parts.length !== 3) return null;
      const [encodedHeader, encodedPayload, encodedSignature] = parts as [string, string, string];
      const header = decodeJsonPart(encodedHeader);
      const payload = decodeJsonPart(encodedPayload);
      if (!header || !payload) return null;
      // Algorithme épinglé : jamais celui indiqué par le jeton lui-même (connu ou non).
      if (header["alg"] !== "RS256" || typeof header["kid"] !== "string") return null;

      const jwk = await this.signingKey(header["kid"]);
      if (!jwk) return null;
      if (jwk.kty !== "RSA" || !jwk.n || !jwk.e) return null;
      const publicKey = createPublicKey({
        key: { kty: "RSA", n: jwk.n, e: jwk.e, alg: "RS256", use: "sig" },
        format: "jwk",
      });
      const signatureOk = verifySignature(
        "RSA-SHA256",
        Buffer.from(`${encodedHeader}.${encodedPayload}`),
        { key: publicKey, padding: constants.RSA_PKCS1_PADDING },
        Buffer.from(encodedSignature, "base64url"),
      );
      if (!signatureOk) return null;

      const nowSeconds = Math.floor(Date.now() / 1000);
      const audience = payload["aud"];
      const audienceOk =
        audience === this.clientId ||
        (Array.isArray(audience) && audience.includes(this.clientId));
      const expiresAt = payload["exp"];
      const email = payload["email"];
      if (
        typeof payload["iss"] !== "string" ||
        !GOOGLE_ISSUERS.has(payload["iss"]) ||
        !audienceOk ||
        typeof expiresAt !== "number" ||
        expiresAt <= nowSeconds ||
        typeof payload["sub"] !== "string" ||
        typeof email !== "string"
      ) {
        return null;
      }
      const nonce = typeof payload["nonce"] === "string" ? payload["nonce"] : undefined;
      if (expectedNonce !== undefined && nonce !== expectedNonce) return null;

      return {
        sub: payload["sub"],
        email,
        emailVerified: payload["email_verified"] === true || payload["email_verified"] === "true",
        hostedDomain: typeof payload["hd"] === "string" ? payload["hd"] : undefined,
        nonce,
      };
    } catch {
      return null;
    }
  }

  private async signingKey(kid: string): Promise<GoogleJwk | null> {
    const cached = this.cache && this.cache.expiresAt > Date.now() ? this.cache.keys : null;
    const cachedKey = cached?.find((key) => key.kid === kid);
    if (cachedKey) return cachedKey;
    const keys = await this.fetchKeys();
    return keys.find((key) => key.kid === kid) ?? null;
  }

  private async fetchKeys(): Promise<GoogleJwk[]> {
    try {
      const response = await fetch(CERTS_URL, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) return [];
      const body = asRecord((await response.json()) as unknown);
      const keys = Array.isArray(body?.["keys"]) ? (body["keys"] as GoogleJwk[]) : [];
      const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get("cache-control") ?? "")?.[1] ?? 3600);
      this.cache = { keys, expiresAt: Date.now() + maxAge * 1000 };
      return keys;
    } catch (cause) {
      logger.error("Lecture des clés publiques Google impossible :", cause);
      return [];
    }
  }
}
