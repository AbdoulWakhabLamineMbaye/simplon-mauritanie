import { randomUUID } from "node:crypto";
import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { SqlParams } from "../sql.js";
import { alreadySubscribed, subscriberNotFound } from "../../../domain/errors/DomainError.js";
import type { Subscriber } from "../../../domain/entities/newsletter/Subscriber.js";
import type {
  NewSubscriber,
  SubscriberChanges,
  SubscriberRepository,
} from "../../../domain/repositories/newsletter/SubscriberRepository.js";

interface SubscriberRow extends RowDataPacket {
  id: string;
  email: string;
  is_active: number;
  source: string;
  unsubscribed_at: Date | null;
  created_at: Date;
}

const SELECT = "SELECT id, email, is_active, source, unsubscribed_at, created_at FROM newsletter_subscribers";

function toSubscriber(row: SubscriberRow): Subscriber {
  return {
    id: row.id,
    email: row.email,
    isActive: Boolean(row.is_active),
    source: row.source,
    unsubscribedAt: row.unsubscribed_at,
    createdAt: row.created_at,
  };
}

export class MysqlSubscriberRepository implements SubscriberRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findAll(): Promise<Subscriber[]> {
    const [rows] = await this.pool.execute<SubscriberRow[]>(`${SELECT} ORDER BY created_at DESC, id`);
    return rows.map(toSubscriber);
  }

  async findById(id: string): Promise<Subscriber | null> {
    const [rows] = await this.pool.execute<SubscriberRow[]>(`${SELECT} WHERE id = :id`, { id });
    return rows[0] ? toSubscriber(rows[0]) : null;
  }

  async findByEmail(email: string): Promise<Subscriber | null> {
    const [rows] = await this.pool.execute<SubscriberRow[]>(`${SELECT} WHERE email = :email`, { email });
    return rows[0] ? toSubscriber(rows[0]) : null;
  }

  async findByUnsubscribeTokenHash(tokenHash: string): Promise<Subscriber | null> {
    const [rows] = await this.pool.execute<SubscriberRow[]>(`${SELECT} WHERE unsubscribe_token_hash = :tokenHash`, {
      tokenHash,
    });
    return rows[0] ? toSubscriber(rows[0]) : null;
  }

  async countActive(): Promise<number> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM newsletter_subscribers WHERE is_active = TRUE",
    );
    return Number(rows[0]?.["total"] ?? 0);
  }

  async create(subscriber: NewSubscriber): Promise<Subscriber> {
    const id = randomUUID();
    try {
      await this.pool.execute(
        `INSERT INTO newsletter_subscribers (id, email, source, unsubscribe_token_hash)
         VALUES (:id, :email, :source, :unsubscribeTokenHash)`,
        { id, ...subscriber },
      );
    } catch (cause) {
      // Deux inscriptions simultanées de la même adresse : la contrainte d'unicité refuse la seconde.
      if (typeof cause === "object" && cause !== null && "code" in cause && cause.code === "ER_DUP_ENTRY") {
        throw alreadySubscribed();
      }
      throw cause;
    }
    return this.getById(id);
  }

  async update(id: string, changes: SubscriberChanges): Promise<Subscriber> {
    const assignments: string[] = [];
    const params: SqlParams = { id };
    if (changes.isActive !== undefined) {
      assignments.push("is_active = :isActive");
      params["isActive"] = changes.isActive;
    }
    if (changes.unsubscribedAt !== undefined) {
      assignments.push("unsubscribed_at = :unsubscribedAt");
      params["unsubscribedAt"] = changes.unsubscribedAt;
    }
    if (changes.unsubscribeTokenHash !== undefined) {
      assignments.push("unsubscribe_token_hash = :unsubscribeTokenHash");
      params["unsubscribeTokenHash"] = changes.unsubscribeTokenHash;
    }
    if (assignments.length > 0) {
      const [result] = await this.pool.execute<ResultSetHeader>(
        `UPDATE newsletter_subscribers SET ${assignments.join(", ")} WHERE id = :id`,
        params,
      );
      if (result.affectedRows === 0) throw subscriberNotFound();
    }
    return this.getById(id);
  }

  async delete(id: string): Promise<void> {
    const [result] = await this.pool.execute<ResultSetHeader>("DELETE FROM newsletter_subscribers WHERE id = :id", {
      id,
    });
    if (result.affectedRows === 0) throw subscriberNotFound();
  }

  private async getById(id: string): Promise<Subscriber> {
    const subscriber = await this.findById(id);
    if (!subscriber) throw subscriberNotFound();
    return subscriber;
  }
}
