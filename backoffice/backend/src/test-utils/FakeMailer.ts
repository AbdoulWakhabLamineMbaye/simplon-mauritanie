import type { NewsletterMailer, NewsletterWelcomeEmail } from "../domain/services/newsletter/NewsletterMailer.js";
import type { AdminNotificationEmail, NotificationMailer } from "../domain/services/notifications/NotificationMailer.js";
import type {
  SubmissionAcknowledgementEmail,
  SubmissionMailer,
} from "../domain/services/submissions/SubmissionMailer.js";
import type {
  AccountInvitationEmail,
  AccountMailer,
  PasswordResetEmail,
} from "../domain/services/users/AccountMailer.js";

/** Garde les e-mails en mémoire au lieu de les envoyer. `failing` simule un serveur SMTP en panne. */
export class FakeMailer implements AccountMailer, NotificationMailer, SubmissionMailer, NewsletterMailer {
  readonly invitations: AccountInvitationEmail[] = [];
  readonly passwordResets: PasswordResetEmail[] = [];
  readonly adminNotifications: AdminNotificationEmail[] = [];
  readonly acknowledgements: SubmissionAcknowledgementEmail[] = [];
  readonly newsletterWelcomes: NewsletterWelcomeEmail[] = [];
  failing = false;

  private async record<T>(list: T[], email: T): Promise<void> {
    if (this.failing) throw new Error("SMTP indisponible");
    list.push(email);
  }

  sendAccountInvitation(email: AccountInvitationEmail): Promise<void> {
    return this.record(this.invitations, email);
  }

  sendPasswordReset(email: PasswordResetEmail): Promise<void> {
    return this.record(this.passwordResets, email);
  }

  sendAdminNotification(email: AdminNotificationEmail): Promise<void> {
    return this.record(this.adminNotifications, email);
  }

  sendSubmissionAcknowledgement(email: SubmissionAcknowledgementEmail): Promise<void> {
    return this.record(this.acknowledgements, email);
  }

  sendNewsletterWelcome(email: NewsletterWelcomeEmail): Promise<void> {
    return this.record(this.newsletterWelcomes, email);
  }
}
