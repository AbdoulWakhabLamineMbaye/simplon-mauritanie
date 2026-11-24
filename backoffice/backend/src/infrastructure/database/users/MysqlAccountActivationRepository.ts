import { randomUUID } from "node:crypto";
import type { Pool, RowDataPacket } from "mysql2/promise";
import type { AccountActivation } from "../../../domain/entities/users/AccountActivation.js";
import type {
  AccountActivationRepository,
  NewAccountActivation,
} from "../../../domain/repositories/users/AccountActivationRepository.js";

interface AccountActivationRow extends RowDataPacket {
  id: string;
  token_hash: string;
  user_id: string;
  expires_at: Date;
  created_at: Date;
}

const COLUMNS = "id, token_hash, user_id, expires_at, created_at";

function toAccountActivation(row: AccountActivationRow): AccountActivation {
  return {
    id: row.id,
    tokenHash: row.token_hash,
    userId: row.user_id,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}

export class MysqlAccountActivationRepository implements AccountActivationRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(activation: NewAccountActivation): Promise<AccountActivation> {
    const id = randomUUID();
    await this.pool.execute(
      `INSERT INTO account_activations (id, token_hash, user_id, expires_at)
       VALUES (:id, :tokenHash, :userId, :expiresAt)`,
      { id, ...activation },
    );
    const [rows] = await this.pool.execute<AccountActivationRow[]>(
      `SELECT ${COLUMNS} FROM account_activations WHERE id = :id`,
      { id },
    );
    if (!rows[0]) throw new Error("Le lien d'activation créé est introuvable.");
    return toAccountActivation(rows[0]);
  }

  async findByTokenHash(tokenHash: string): Promise<AccountActivation | null> {
    const [rows] = await this.pool.execute<AccountActivationRow[]>(
      `SELECT ${COLUMNS} FROM account_activations WHERE token_hash = :tokenHash`,
      { tokenHash },
    );
    return rows[0] ? toAccountActivation(rows[0]) : null;
  }

  async deleteByUserId(userId: string): Promise<void> {
    await this.pool.execute("DELETE FROM account_activations WHERE user_id = :userId", { userId });
  }

  async deleteExpired(now: Date): Promise<void> {
    await this.pool.execute("DELETE FROM account_activations WHERE expires_at <= :now", { now });
  }
}
