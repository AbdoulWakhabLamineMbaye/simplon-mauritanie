import { randomUUID } from "node:crypto";
import type { Pool, RowDataPacket } from "mysql2/promise";
import type { PasswordReset } from "../../../domain/entities/users/PasswordReset.js";
import type {
  NewPasswordReset,
  PasswordResetRepository,
} from "../../../domain/repositories/users/PasswordResetRepository.js";

interface PasswordResetRow extends RowDataPacket {
  id: string;
  token_hash: string;
  user_id: string;
  expires_at: Date;
  created_at: Date;
}

const COLUMNS = "id, token_hash, user_id, expires_at, created_at";

function toPasswordReset(row: PasswordResetRow): PasswordReset {
  return {
    id: row.id,
    tokenHash: row.token_hash,
    userId: row.user_id,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}

export class MysqlPasswordResetRepository implements PasswordResetRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(reset: NewPasswordReset): Promise<PasswordReset> {
    const id = randomUUID();
    await this.pool.execute(
      `INSERT INTO password_resets (id, token_hash, user_id, expires_at)
       VALUES (:id, :tokenHash, :userId, :expiresAt)`,
      { id, ...reset },
    );
    const [rows] = await this.pool.execute<PasswordResetRow[]>(
      `SELECT ${COLUMNS} FROM password_resets WHERE id = :id`,
      { id },
    );
    if (!rows[0]) throw new Error("La demande de réinitialisation créée est introuvable.");
    return toPasswordReset(rows[0]);
  }

  async findByTokenHash(tokenHash: string): Promise<PasswordReset | null> {
    const [rows] = await this.pool.execute<PasswordResetRow[]>(
      `SELECT ${COLUMNS} FROM password_resets WHERE token_hash = :tokenHash`,
      { tokenHash },
    );
    return rows[0] ? toPasswordReset(rows[0]) : null;
  }

  async deleteByUserId(userId: string): Promise<void> {
    await this.pool.execute("DELETE FROM password_resets WHERE user_id = :userId", { userId });
  }

  async deleteExpired(now: Date): Promise<void> {
    await this.pool.execute("DELETE FROM password_resets WHERE expires_at <= :now", { now });
  }
}
