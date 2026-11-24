export interface AdminNotificationEmail {
  to: string;
  firstName: string;
  title: string;
  body: string;
  /** Adresse de l'élément concerné dans l'administration. */
  url: string;
}

export interface NotificationMailer {
  /** Prévient un administrateur par e-mail. Rejette si l'e-mail n'a pas pu être remis au serveur SMTP. */
  sendAdminNotification(email: AdminNotificationEmail): Promise<void>;
}
