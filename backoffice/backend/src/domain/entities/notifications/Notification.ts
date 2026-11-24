export const NOTIFICATION_TYPES = ["submission", "newsletter_subscriber"] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** Notification du back-office, propre à un destinataire. */
export interface Notification {
  id: string;
  recipientId: string;
  type: NotificationType;
  title: string;
  body: string;
  /** Élément concerné (demande, abonné), ouvert au clic sur la notification. */
  entityId: string | null;
  /** Date de lecture, ou `null` : la notification est encore à lire. */
  readAt: Date | null;
  createdAt: Date;
}
