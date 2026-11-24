import { randomUUID } from "node:crypto";
import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { notificationNotFound } from "../../../domain/errors/DomainError.js";
import type { Notification, NotificationType } from "../../../domain/entities/notifications/Notification.js";
import type {
  NewNotification,
  NotificationRepository,
} from "../../../domain/repositories/notifications/NotificationRepository.js";

interface NotificationRow extends RowDataPacket {
  id: string;
  recipient_id: string;
  type: NotificationType;
  title: string;
  body: string;
  entity_id: string | null;
  read_at: Date | null;
  created_at: Date;
}

const COLUMNS = "id, recipient_id, type, title, body, entity_id, read_at, created_at";

function toNotification(row: NotificationRow): Notification {
  return {
    id: row.id,
    recipientId: row.recipient_id,
    type: row.type,
    title: row.title,
    body: row.body,
    entityId: row.entity_id,
    readAt: row.read_at,
    createdAt: row.created_at,
  };
}

export class MysqlNotificationRepository implements NotificationRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async createMany(notifications: NewNotification[]): Promise<void> {
    for (const notification of notifications) {
      await this.pool.execute(
        `INSERT INTO notifications (id, recipient_id, type, title, body, entity_id)
         VALUES (:id, :recipientId, :type, :title, :body, :entityId)`,
        { id: randomUUID(), ...notification },
      );
    }
  }

  async listForRecipient(recipientId: string, limit: number): Promise<Notification[]> {
    // `limit` est un entier choisi par le code : écrit dans la requête, il évite les limites des requêtes préparées.
    const [rows] = await this.pool.execute<NotificationRow[]>(
      `SELECT ${COLUMNS} FROM notifications WHERE recipient_id = :recipientId
       ORDER BY created_at DESC, id LIMIT ${Math.trunc(limit)}`,
      { recipientId },
    );
    return rows.map(toNotification);
  }

  async countUnread(recipientId: string): Promise<number> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM notifications WHERE recipient_id = :recipientId AND read_at IS NULL",
      { recipientId },
    );
    return Number(rows[0]?.total ?? 0);
  }

  async markRead(id: string, recipientId: string): Promise<void> {
    const [result] = await this.pool.execute<ResultSetHeader>(
      `UPDATE notifications SET read_at = COALESCE(read_at, CURRENT_TIMESTAMP(3))
       WHERE id = :id AND recipient_id = :recipientId`,
      { id, recipientId },
    );
    if (result.affectedRows === 0) throw notificationNotFound();
  }

  async markAllRead(recipientId: string): Promise<void> {
    await this.pool.execute(
      "UPDATE notifications SET read_at = CURRENT_TIMESTAMP(3) WHERE recipient_id = :recipientId AND read_at IS NULL",
      { recipientId },
    );
  }
}
