import { randomUUID } from "node:crypto";
import type { Pool, RowDataPacket } from "mysql2/promise";
import type { Session } from "../../../domain/entities/users/Session.js";
import type { NewSession, SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";

interface SessionRow extends RowDataPacket {
  id: string;
  token_hash: string;
  user_id: string;
  expires_at: Date;
  created_at: Date;
}

const COLUMNS = "id, token_hash, user_id, expires_at, created_at";

function toSession(row: SessionRow): Session {
  return {
    id: row.id,
    tokenHash: row.token_hash,
    userId: row.user_id,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}

export class MysqlSessionRepository implements SessionRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(session: NewSession): Promise<Session> {
    const id = randomUUID();
    await this.pool.execute(
      `INSERT INTO sessions (id, token_hash, user_id, expires_at)
       VALUES (:id, :tokenHash, :userId, :expiresAt)`,
      { id, ...session },
    );
    const [rows] = await this.pool.execute<SessionRow[]>(`SELECT ${COLUMNS} FROM sessions WHERE id = :id`, { id });
    if (!rows[0]) throw new Error("La session créée est introuvable.");
    return toSession(rows[0]);
  }

  async findByTokenHash(tokenHash: string): Promise<Session | null> {
    const [rows] = await this.pool.execute<SessionRow[]>(
      `SELECT ${COLUMNS} FROM sessions WHERE token_hash = :tokenHash`,
      { tokenHash },
    );
    return rows[0] ? toSession(rows[0]) : null;
  }

  async updateExpiry(tokenHash: string, expiresAt: Date): Promise<void> {
    await this.pool.execute("UPDATE sessions SET expires_at = :expiresAt WHERE token_hash = :tokenHash", {
      tokenHash,
      expiresAt,
    });
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    await this.pool.execute("DELETE FROM sessions WHERE token_hash = :tokenHash", { tokenHash });
  }

  async deleteByUserId(userId: string): Promise<void> {
    await this.pool.execute("DELETE FROM sessions WHERE user_id = :userId", { userId });
  }

  async deleteExpired(now: Date): Promise<void> {
    await this.pool.execute("DELETE FROM sessions WHERE expires_at <= :now", { now });
  }
}
