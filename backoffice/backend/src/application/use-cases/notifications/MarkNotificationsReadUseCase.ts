import type { NotificationRepository } from "../../../domain/repositories/notifications/NotificationRepository.js";

export class MarkNotificationsReadUseCase {
  private readonly notifications: NotificationRepository;

  constructor(notifications: NotificationRepository) {
    this.notifications = notifications;
  }

  /** Marque comme lue une notification de l'utilisateur. */
  markOne(id: string, recipientId: string): Promise<void> {
    return this.notifications.markRead(id, recipientId);
  }

  /** Marque comme lues toutes les notifications de l'utilisateur. */
  markAll(recipientId: string): Promise<void> {
    return this.notifications.markAllRead(recipientId);
  }
}
