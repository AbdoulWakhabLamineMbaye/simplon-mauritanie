import type { Subscriber } from "../../entities/newsletter/Subscriber.js";

export interface NewSubscriber {
  email: string;
  source: string;
  /** Empreinte SHA-256 du jeton du lien de désinscription : le jeton en clair n'est jamais enregistré. */
  unsubscribeTokenHash: string;
}

export interface SubscriberChanges {
  isActive?: boolean;
  unsubscribedAt?: Date | null;
  unsubscribeTokenHash?: string;
}

export interface SubscriberRepository {
  /** Tous les inscrits, de l'inscription la plus récente à la plus ancienne. */
  findAll(): Promise<Subscriber[]>;
  findById(id: string): Promise<Subscriber | null>;
  findByEmail(email: string): Promise<Subscriber | null>;
  findByUnsubscribeTokenHash(tokenHash: string): Promise<Subscriber | null>;
  countActive(): Promise<number>;
  /** Lève `ALREADY_SUBSCRIBED` si l'e-mail est déjà inscrit. */
  create(subscriber: NewSubscriber): Promise<Subscriber>;
  /** Lève `SUBSCRIBER_NOT_FOUND` si l'abonné n'existe pas. */
  update(id: string, changes: SubscriberChanges): Promise<Subscriber>;
  /** Lève `SUBSCRIBER_NOT_FOUND` si l'abonné n'existe pas. */
  delete(id: string): Promise<void>;
}
