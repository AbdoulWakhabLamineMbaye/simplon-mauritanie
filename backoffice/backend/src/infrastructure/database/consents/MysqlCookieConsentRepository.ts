import { randomUUID } from "node:crypto";
import type { Pool, RowDataPacket } from "mysql2/promise";
import type { CookieConsent } from "../../../domain/entities/consents/CookieConsent.js";
import { offsetOf, type PageRequest, type Paginated } from "../../../domain/entities/shared/Pagination.js";
import type {
  CookieConsentRepository,
  CookieConsentStats,
  NewCookieConsent,
} from "../../../domain/repositories/consents/CookieConsentRepository.js";

interface ConsentRow extends RowDataPacket {
  id: string;
  visitor_id: string;
  analytics: number;
  marketing: number;
  policy_version: string;
  created_at: Date;
}

function toConsent(row: ConsentRow): CookieConsent {
  return {
    id: row.id,
    visitorId: row.visitor_id,
    choices: { analytics: Boolean(row.analytics), marketing: Boolean(row.marketing) },
    policyVersion: row.policy_version,
    createdAt: row.created_at,
  };
}

export class MysqlCookieConsentRepository implements CookieConsentRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(consent: NewCookieConsent): Promise<CookieConsent> {
    const id = randomUUID();
    await this.pool.execute(
      `INSERT INTO cookie_consents (id, visitor_id, analytics, marketing, policy_version)
       VALUES (:id, :visitorId, :analytics, :marketing, :policyVersion)`,
      { id, visitorId: consent.visitorId, ...consent.choices, policyVersion: consent.policyVersion },
    );
    const [rows] = await this.pool.execute<ConsentRow[]>("SELECT * FROM cookie_consents WHERE id = :id", { id });
    if (!rows[0]) throw new Error("Le consentement enregistré est introuvable.");
    return toConsent(rows[0]);
  }

  async list(page: PageRequest): Promise<Paginated<CookieConsent>> {
    const limit = Math.trunc(page.pageSize);
    const offset = Math.trunc(offsetOf(page));
    const [rows] = await this.pool.execute<ConsentRow[]>(
      `SELECT * FROM cookie_consents ORDER BY created_at DESC, id LIMIT ${limit} OFFSET ${offset}`,
    );
    const [totals] = await this.pool.execute<RowDataPacket[]>("SELECT COUNT(*) AS total FROM cookie_consents");
    return { items: rows.map(toConsent), total: Number(totals[0]?.["total"] ?? 0), page: page.page, pageSize: limit };
  }

  async stats(): Promise<CookieConsentStats> {
    const [totals] = await this.pool.execute<RowDataPacket[]>(
      "SELECT COUNT(*) AS total, SUM(analytics) AS analytics, SUM(marketing) AS marketing FROM cookie_consents",
    );
    const [versions] = await this.pool.execute<RowDataPacket[]>(
      "SELECT policy_version AS version, COUNT(*) AS count FROM cookie_consents GROUP BY policy_version ORDER BY version DESC",
    );
    const total = Number(totals[0]?.["total"] ?? 0);
    const rate = (accepted: unknown) => (total === 0 ? 0 : Number(accepted ?? 0) / total);
    return {
      total,
      acceptanceRate: { analytics: rate(totals[0]?.["analytics"]), marketing: rate(totals[0]?.["marketing"]) },
      byVersion: versions.map((row) => ({ version: String(row["version"]), count: Number(row["count"]) })),
    };
  }
}
