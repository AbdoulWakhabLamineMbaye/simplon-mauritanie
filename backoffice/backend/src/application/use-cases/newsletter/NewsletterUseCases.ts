import { alreadySubscribed, subscriberNotFound } from "../../../domain/errors/DomainError.js";
import { normalizeSubscriberEmail, type Subscriber } from "../../../domain/entities/newsletter/Subscriber.js";
import type { SubscriberChanges, SubscriberRepository } from "../../../domain/repositories/newsletter/SubscriberRepository.js";
import type { NewsletterMailer } from "../../../domain/services/newsletter/NewsletterMailer.js";
import type { AdminNotifier } from "../../../domain/services/notifications/AdminNotifier.js";
import { sha256Hex } from "../../../utils/crypto.js";
import { logger } from "../../../utils/logger.js";
import { generateSessionToken } from "../../../utils/tokenGenerator.js";
import { exportDate, toSpreadsheet, type ExportedFile, type ExportFormat } from "../../shared/export.js";

export class SubscribeUseCase {
  private readonly subscribers: SubscriberRepository;
  private readonly notifier: AdminNotifier;
  private readonly mailer: NewsletterMailer;

  constructor(subscribers: SubscriberRepository, notifier: AdminNotifier, mailer: NewsletterMailer) {
    this.subscribers = subscribers;
    this.notifier = notifier;
    this.mailer = mailer;
  }

  /**
   * Inscrit l'e-mail (ou réinscrit une personne désinscrite), lui envoie son lien de désinscription et
   * prévient les administrateurs. Lève `ALREADY_SUBSCRIBED` si l'e-mail est déjà inscrit.
   */
  async execute(rawEmail: string, source = "site"): Promise<Subscriber> {
    const email = normalizeSubscriberEmail(rawEmail);
    const token = generateSessionToken();
    const unsubscribeTokenHash = sha256Hex(token);

    const existing = await this.subscribers.findByEmail(email);
    if (existing?.isActive) throw alreadySubscribed();

    const subscriber = existing
      ? await this.subscribers.update(existing.id, { isActive: true, unsubscribedAt: null, unsubscribeTokenHash })
      : await this.subscribers.create({ email, source: source.slice(0, 50), unsubscribeTokenHash });

    await this.mailer
      .sendNewsletterWelcome({ to: subscriber.email, unsubscribeToken: token })
      .catch((cause: unknown) => logger.error(`Confirmation d'inscription à ${subscriber.email} impossible :`, cause));

    await this.notifier.notify({
      type: "newsletter_subscriber",
      title: "Nouvel abonné à la newsletter",
      body: `${subscriber.email} s'est abonné à la newsletter.`,
      entityId: subscriber.id,
    });
    return subscriber;
  }
}

/** Désinscription depuis le lien reçu par e-mail. Sans effet (et sans erreur) si le lien est inconnu. */
export class UnsubscribeUseCase {
  private readonly subscribers: SubscriberRepository;

  constructor(subscribers: SubscriberRepository) {
    this.subscribers = subscribers;
  }

  async execute(token: string, now = new Date()): Promise<void> {
    const subscriber = await this.subscribers.findByUnsubscribeTokenHash(sha256Hex(token));
    if (!subscriber || !subscriber.isActive) return;
    await this.subscribers.update(subscriber.id, { isActive: false, unsubscribedAt: now });
  }
}

export class ListSubscribersUseCase {
  private readonly subscribers: SubscriberRepository;

  constructor(subscribers: SubscriberRepository) {
    this.subscribers = subscribers;
  }

  /** Tous les inscrits, du plus récent au plus ancien. */
  execute(): Promise<Subscriber[]> {
    return this.subscribers.findAll();
  }
}

/** Back-office : désinscrire ou réinscrire une personne (à sa demande, par exemple). */
export class UpdateSubscriberUseCase {
  private readonly subscribers: SubscriberRepository;

  constructor(subscribers: SubscriberRepository) {
    this.subscribers = subscribers;
  }

  async execute(id: string, isActive: boolean, now = new Date()): Promise<Subscriber> {
    const subscriber = await this.subscribers.findById(id);
    if (!subscriber) throw subscriberNotFound();
    if (subscriber.isActive === isActive) return subscriber;
    const changes: SubscriberChanges = { isActive, unsubscribedAt: isActive ? null : now };
    return this.subscribers.update(id, changes);
  }
}

/** Suppression définitive d'une adresse (droit à l'effacement). */
export class DeleteSubscriberUseCase {
  private readonly subscribers: SubscriberRepository;

  constructor(subscribers: SubscriberRepository) {
    this.subscribers = subscribers;
  }

  execute(id: string): Promise<void> {
    return this.subscribers.delete(id);
  }
}

export class ExportSubscribersUseCase {
  private readonly subscribers: SubscriberRepository;

  constructor(subscribers: SubscriberRepository) {
    this.subscribers = subscribers;
  }

  /** Fichier CSV ou Excel de tous les inscrits, du plus récent au plus ancien. */
  async execute(format: ExportFormat, now = new Date()): Promise<ExportedFile> {
    const subscribers = await this.subscribers.findAll();
    const rows = [
      ["E-mail", "Date d'inscription (UTC)", "État", "Origine", "Désinscription (UTC)"],
      ...subscribers.map((subscriber) => [
        subscriber.email,
        exportDate.format(subscriber.createdAt),
        subscriber.isActive ? "Actif" : "Désinscrit",
        subscriber.source,
        subscriber.unsubscribedAt ? exportDate.format(subscriber.unsubscribedAt) : "",
      ]),
    ];
    return toSpreadsheet(format, "inscrits-newsletter", "Inscrits", rows, now);
  }
}
