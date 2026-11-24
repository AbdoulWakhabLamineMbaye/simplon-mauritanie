import type { Notification } from "../../entities/notifications/Notification.js";

export type NewNotification = Omit<Notification, "id" | "readAt" | "createdAt">;

export interface NotificationRepository {
  createMany(notifications: NewNotification[]): Promise<void>;
  /** Les dernières notifications du destinataire, de la plus récente à la plus ancienne. */
  listForRecipient(recipientId: string, limit: number): Promise<Notification[]>;
  countUnread(recipientId: string): Promise<number>;
  /** Lève `NOTIFICATION_NOT_FOUND` si la notification n'existe pas ou n'est pas destinée à cet utilisateur. */
  markRead(id: string, recipientId: string): Promise<void>;
  markAllRead(recipientId: string): Promise<void>;
}
