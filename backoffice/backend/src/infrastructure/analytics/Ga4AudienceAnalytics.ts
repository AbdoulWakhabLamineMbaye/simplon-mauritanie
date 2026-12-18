import { createPrivateKey, createSign, type KeyObject } from "node:crypto";

import type { AudienceReport, AudienceSource } from "../../domain/entities/audience/AudienceReport.js";
import type { AudienceAnalytics } from "../../domain/services/audience/AudienceAnalytics.js";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const ANALYTICS_API_BASE = "https://analyticsdata.googleapis.com/v1beta";
const ANALYTICS_SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const JWT_LIFETIME_SECONDS = 3600;
const TOKEN_REFRESH_MARGIN_MS = 60_000;
const SOURCE_LIMIT = 5;
const REQUEST_TIMEOUT_MS = 8000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Aucune configuration GA4 : le rapport n'est pas affiché (tableau de bord inchangé). */
export class DisabledGa4AudienceAnalytics implements AudienceAnalytics {
  async report(_days: number): Promise<AudienceReport | null> {
    return null;
  }
}

export interface Ga4AudienceConfig {
  /** Identifiant numérique de la propriété GA4 (« 123456789 »). */
  propertyId: string;
  /** Compte de service autorisé en lecture sur la propriété (Analytics Data API activée). */
  clientEmail: string;
  /** Clé privée PEM du compte de service (`\n` littéraux acceptés, comme dans un .env). */
  privateKey: string;
  fetch?: typeof fetch | undefined;
  now?: (() => Date) | undefined;
  tokenUrl?: string | undefined;
  apiBaseUrl?: string | undefined;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

function toCount(value: unknown): number {
  const parsed = typeof value === "string" || typeof value === "number" ? Number(value) : 0;
  return Number.isFinite(parsed) ? Math.round(parsed) : 0;
}

function metricAt(row: Record<string, unknown> | undefined, index: number): number {
  const values = row?.["metricValues"];
  if (!Array.isArray(values)) return 0;
  return toCount(asRecord(values[index])?.["value"]);
}

function dimensionAt(row: Record<string, unknown> | undefined, index: number): string {
  const values = row?.["dimensionValues"];
  if (!Array.isArray(values)) return "";
  const value = asRecord(values[index])?.["value"];
  return typeof value === "string" ? value.trim() : "";
}

function reportRows(report: unknown): Record<string, unknown>[] {
  const rows = asRecord(report)?.["rows"];
  return Array.isArray(rows)
    ? rows.map((row) => asRecord(row)).filter((row): row is Record<string, unknown> => row !== null)
    : [];
}

/** Fenêtre de `days` jours calendaires UTC, aujourd'hui inclus (29 jours avant aujourd'hui pour 30 jours). */
function dateRange(days: number, now: Date): { startDate: string; endDate: string } {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end.getTime() - (Math.max(1, Math.floor(days)) - 1) * DAY_MS);
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

function parseSources(report: unknown): AudienceSource[] {
  return reportRows(report).flatMap((row) => {
    const source = dimensionAt(row, 0) || "(non renseignée)";
    return [{ source, visits: metricAt(row, 0) }];
  });
}

/**
 * Adaptateur Google Analytics 4 Data API (REST) : compte de service → jeton OAuth2
 * (assertion JWT RS256, mis en cache) → deux rapports `runReport` (totaux et sources).
 * N'écrit jamais dans le journal : il lève des erreurs (cause comprise), journalisées
 * une seule fois par le cas d'usage appelant.
 */
export class Ga4AudienceAnalytics implements AudienceAnalytics {
  private readonly propertyId: string;
  private readonly clientEmail: string;
  private readonly privateKey: KeyObject;
  private readonly fetchImpl: typeof fetch;
  private readonly now: () => Date;
  private readonly tokenUrl: string;
  private readonly apiBaseUrl: string;
  private token: { value: string; expiresAt: number } | null = null;

  constructor(config: Ga4AudienceConfig) {
    this.propertyId = config.propertyId;
    this.clientEmail = config.clientEmail;
    try {
      this.privateKey = createPrivateKey(config.privateKey.replaceAll("\\n", "\n"));
    } catch (cause) {
      // Au démarrage plutôt qu'au premier chargement du tableau de bord, avec la vraie cause.
      throw new Error("GA4_SERVICE_ACCOUNT_PRIVATE_KEY n'est pas une clé privée PEM lisible.", { cause });
    }
    this.fetchImpl = config.fetch ?? globalThis.fetch;
    this.now = config.now ?? (() => new Date());
    this.tokenUrl = config.tokenUrl ?? TOKEN_URL;
    this.apiBaseUrl = (config.apiBaseUrl ?? ANALYTICS_API_BASE).replace(/\/+$/, "");
  }

  async report(days: number): Promise<AudienceReport> {
    const accessToken = await this.accessToken();
    const range = dateRange(days, this.now());
    const [totals, sources] = await Promise.all([
      this.runReport(accessToken, {
        dateRanges: [range],
        metrics: [{ name: "sessions" }, { name: "screenPageViews" }],
      }),
      this.runReport(accessToken, {
        dateRanges: [range],
        dimensions: [{ name: "sessionSourceMedium" }],
        metrics: [{ name: "sessions" }],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: String(SOURCE_LIMIT),
      }),
    ]);

    const totalRow = reportRows(totals)[0];
    return {
      visits: metricAt(totalRow, 0),
      pageViews: metricAt(totalRow, 1),
      sources: parseSources(sources),
    };
  }

  private assertion(): string {
    const nowSeconds = Math.floor(this.now().getTime() / 1000);
    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
      iss: this.clientEmail,
      scope: ANALYTICS_SCOPE,
      aud: this.tokenUrl,
      iat: nowSeconds,
      exp: nowSeconds + JWT_LIFETIME_SECONDS,
    })}`;
    const signature = createSign("RSA-SHA256").update(unsigned).sign(this.privateKey).toString("base64url");
    return `${unsigned}.${signature}`;
  }

  private async accessToken(): Promise<string> {
    const nowMs = this.now().getTime();
    if (this.token && this.token.expiresAt > nowMs) return this.token.value;

    let response: Response;
    try {
      response = await this.fetchImpl(this.tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
          assertion: this.assertion(),
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (cause) {
      throw new Error("Service Google Analytics injoignable.", { cause });
    }
    if (!response.ok) {
      const failure = asRecord(await response.json().catch(() => null));
      const reason = typeof failure?.["error"] === "string" ? ` : ${failure["error"]}` : "";
      throw new Error(`Jeton Google Analytics refusé (HTTP ${response.status})${reason}.`);
    }
    const body = asRecord(await response.json().catch(() => null));
    const token = body?.["access_token"];
    if (typeof token !== "string" || !token) {
      throw new Error("Réponse Google Analytics invalide.");
    }
    const expiresIn = Number(body?.["expires_in"] ?? JWT_LIFETIME_SECONDS);
    const lifetimeMs = Number.isFinite(expiresIn) ? Math.max(0, expiresIn * 1000) : JWT_LIFETIME_SECONDS * 1000;
    this.token = { value: token, expiresAt: nowMs + Math.max(0, lifetimeMs - TOKEN_REFRESH_MARGIN_MS) };
    return token;
  }

  private async runReport(accessToken: string, payload: Record<string, unknown>): Promise<unknown> {
    const url = `${this.apiBaseUrl}/properties/${encodeURIComponent(this.propertyId)}:runReport`;
    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (cause) {
      throw new Error("Service Google Analytics injoignable.", { cause });
    }
    if (!response.ok) {
      const failure = asRecord(await response.json().catch(() => null));
      const error = asRecord(failure?.["error"]);
      const reason = typeof error?.["status"] === "string" ? ` : ${error["status"]}` : "";
      throw new Error(`Requête Google Analytics refusée (HTTP ${response.status})${reason}.`);
    }
    return response.json();
  }
}
