import type { Notification } from "../../../domain/entities/notifications/Notification.js";
import type { NotificationRepository } from "../../../domain/repositories/notifications/NotificationRepository.js";

// Nombre de notifications renvoyées : la cloche n'affiche que les plus récentes.
const RECENT_NOTIFICATIONS = 30;

export interface NotificationInbox {
  notifications: Notification[];
  unreadCount: number;
}

export class ListNotificationsUseCase {
  private readonly notifications: NotificationRepository;

  constructor(notifications: NotificationRepository) {
    this.notifications = notifications;
  }

  /** Les dernières notifications de l'utilisateur, et combien il lui en reste à lire. */
  async execute(recipientId: string): Promise<NotificationInbox> {
    const [notifications, unreadCount] = await Promise.all([
      this.notifications.listForRecipient(recipientId, RECENT_NOTIFICATIONS),
      this.notifications.countUnread(recipientId),
    ]);
    return { notifications, unreadCount };
  }
}
