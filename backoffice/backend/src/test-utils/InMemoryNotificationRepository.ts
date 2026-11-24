import { randomUUID } from "node:crypto";
import { notificationNotFound } from "../domain/errors/DomainError.js";
import type { Notification } from "../domain/entities/notifications/Notification.js";
import type {
  NewNotification,
  NotificationRepository,
} from "../domain/repositories/notifications/NotificationRepository.js";

export class InMemoryNotificationRepository implements NotificationRepository {
  readonly notifications: Notification[] = [];

  async createMany(notifications: NewNotification[]): Promise<void> {
    for (const notification of notifications) {
      this.notifications.push({ ...notification, id: randomUUID(), readAt: null, createdAt: new Date() });
    }
  }

  async listForRecipient(recipientId: string, limit: number): Promise<Notification[]> {
    return this.notifications.filter((item) => item.recipientId === recipientId).reverse().slice(0, limit);
  }

  async countUnread(recipientId: string): Promise<number> {
    return this.notifications.filter((item) => item.recipientId === recipientId && !item.readAt).length;
  }

  async markRead(id: string, recipientId: string): Promise<void> {
    const notification = this.notifications.find((item) => item.id === id && item.recipientId === recipientId);
    if (!notification) throw notificationNotFound();
    notification.readAt ??= new Date();
  }

  async markAllRead(recipientId: string): Promise<void> {
    for (const notification of this.notifications) {
      if (notification.recipientId === recipientId) notification.readAt ??= new Date();
    }
  }
}
