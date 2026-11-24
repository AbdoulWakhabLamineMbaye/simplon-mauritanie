import type { NotificationType } from "../../entities/notifications/Notification.js";

export interface AdminNotice {
  type: NotificationType;
  title: string;
  body: string;
  /** Élément concerné, ouvert depuis la notification. */
  entityId: string;
}

export interface AdminNotifier {
  /** Prévient les administrateurs. Ne rejette jamais : un échec de notification ne doit rien faire échouer d'autre. */
  notify(notice: AdminNotice): Promise<void>;
}
