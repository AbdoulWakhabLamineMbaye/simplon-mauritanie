import type { NotificationType } from "../../../domain/entities/notifications/Notification.js";
import type { NotificationRepository } from "../../../domain/repositories/notifications/NotificationRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import type { AdminNotice, AdminNotifier } from "../../../domain/services/notifications/AdminNotifier.js";
import type { NotificationMailer } from "../../../domain/services/notifications/NotificationMailer.js";
import { logger } from "../../../utils/logger.js";

// Page du back-office où se trouve l'élément de chaque type de notification.
const ADMIN_PATHS: Record<NotificationType, (entityId: string) => string> = {
  submission: (id) => `/demandes/${encodeURIComponent(id)}`,
  newsletter_subscriber: () => "/audience/newsletter",
};

/**
 * Prévient tous les administrateurs actifs : une notification dans l'administration (la cloche) et un
 * e-mail avec un lien direct vers l'élément. Ne rejette jamais : le message ou l'inscription qui a déclenché
 * la notification est déjà enregistré, une panne ici ne doit pas le faire échouer.
 */
export class NotifyAdminsUseCase implements AdminNotifier {
  private readonly users: UserRepository;
  private readonly notifications: NotificationRepository;
  private readonly mailer: NotificationMailer;
  /** Adresse du back-office, à laquelle les liens des e-mails ajoutent le chemin de l'élément. */
  private readonly adminUrl: string;

  constructor(users: UserRepository, notifications: NotificationRepository, mailer: NotificationMailer, adminUrl: string) {
    this.users = users;
    this.notifications = notifications;
    this.mailer = mailer;
    this.adminUrl = adminUrl;
  }

  async notify(notice: AdminNotice): Promise<void> {
    try {
      const admins = await this.users.findActiveAdmins();
      if (admins.length === 0) return;

      await this.notifications.createMany(
        admins.map((admin) => ({
          recipientId: admin.id,
          type: notice.type,
          title: notice.title,
          body: notice.body,
          entityId: notice.entityId,
        })),
      );

      const url = `${this.adminUrl}${ADMIN_PATHS[notice.type](notice.entityId)}`;
      // Les e-mails partent en parallèle ; l'échec de l'un n'empêche pas les autres.
      await Promise.all(
        admins.map((admin) =>
          this.mailer
            .sendAdminNotification({ to: admin.email, firstName: admin.firstName, title: notice.title, body: notice.body, url })
            .catch((cause: unknown) => logger.error(`Envoi de la notification à ${admin.email} impossible :`, cause)),
        ),
      );
    } catch (cause) {
      logger.error("Notification des administrateurs impossible :", cause);
    }
  }
}
