import { randomUUID } from "node:crypto";
import { alreadySubscribed, subscriberNotFound } from "../domain/errors/DomainError.js";
import type { CookieConsent } from "../domain/entities/consents/CookieConsent.js";
import type { Subscriber } from "../domain/entities/newsletter/Subscriber.js";
import { offsetOf, type PageRequest, type Paginated } from "../domain/entities/shared/Pagination.js";
import type {
  CookieConsentRepository,
  CookieConsentStats,
  NewCookieConsent,
} from "../domain/repositories/consents/CookieConsentRepository.js";
import type {
  NewSubscriber,
  SubscriberChanges,
  SubscriberRepository,
} from "../domain/repositories/newsletter/SubscriberRepository.js";

type StoredSubscriber = Subscriber & { unsubscribeTokenHash: string };

function view({ unsubscribeTokenHash: _hash, ...subscriber }: StoredSubscriber): Subscriber {
  return { ...subscriber };
}

export class InMemorySubscriberRepository implements SubscriberRepository {
  readonly subscribers: StoredSubscriber[] = [];

  async findAll(): Promise<Subscriber[]> {
    return [...this.subscribers].reverse().map(view);
  }

  async findById(id: string): Promise<Subscriber | null> {
    const found = this.subscribers.find((subscriber) => subscriber.id === id);
    return found ? view(found) : null;
  }

  async findByEmail(email: string): Promise<Subscriber | null> {
    const found = this.subscribers.find((subscriber) => subscriber.email === email);
    return found ? view(found) : null;
  }

  async findByUnsubscribeTokenHash(tokenHash: string): Promise<Subscriber | null> {
    const found = this.subscribers.find((subscriber) => subscriber.unsubscribeTokenHash === tokenHash);
    return found ? view(found) : null;
  }

  async countActive(): Promise<number> {
    return this.subscribers.filter((subscriber) => subscriber.isActive).length;
  }

  async create(subscriber: NewSubscriber): Promise<Subscriber> {
    if (await this.findByEmail(subscriber.email)) throw alreadySubscribed();
    const created: StoredSubscriber = {
      ...subscriber,
      id: randomUUID(),
      isActive: true,
      unsubscribedAt: null,
      createdAt: new Date(),
    };
    this.subscribers.push(created);
    return view(created);
  }

  async update(id: string, changes: SubscriberChanges): Promise<Subscriber> {
    const found = this.subscribers.find((subscriber) => subscriber.id === id);
    if (!found) throw subscriberNotFound();
    Object.assign(found, changes);
    return view(found);
  }

  async delete(id: string): Promise<void> {
    const index = this.subscribers.findIndex((subscriber) => subscriber.id === id);
    if (index === -1) throw subscriberNotFound();
    this.subscribers.splice(index, 1);
  }
}

export class InMemoryCookieConsentRepository implements CookieConsentRepository {
  readonly consents: CookieConsent[] = [];

  async create(consent: NewCookieConsent): Promise<CookieConsent> {
    const created: CookieConsent = { ...consent, id: randomUUID(), createdAt: new Date() };
    this.consents.push(created);
    return created;
  }

  async list(page: PageRequest): Promise<Paginated<CookieConsent>> {
    const items = [...this.consents].reverse();
    const offset = offsetOf(page);
    return {
      items: items.slice(offset, offset + page.pageSize),
      total: items.length,
      page: page.page,
      pageSize: page.pageSize,
    };
  }

  async stats(): Promise<CookieConsentStats> {
    const total = this.consents.length;
    const rate = (key: "analytics" | "marketing") =>
      total === 0 ? 0 : this.consents.filter((consent) => consent.choices[key]).length / total;
    const versions = new Map<string, number>();
    for (const consent of this.consents) {
      versions.set(consent.policyVersion, (versions.get(consent.policyVersion) ?? 0) + 1);
    }
    return {
      total,
      acceptanceRate: { analytics: rate("analytics"), marketing: rate("marketing") },
      byVersion: [...versions.entries()].map(([version, count]) => ({ version, count })),
    };
  }
}
