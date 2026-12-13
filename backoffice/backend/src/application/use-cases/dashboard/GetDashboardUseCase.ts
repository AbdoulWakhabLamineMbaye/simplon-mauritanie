import type { PublicationStatus } from "../../../domain/entities/shared/Publication.js";
import type { Submission } from "../../../domain/entities/submissions/Submission.js";
import { can } from "../../../domain/entities/users/Permissions.js";
import type { User } from "../../../domain/entities/users/User.js";
import type { SubscriberRepository } from "../../../domain/repositories/newsletter/SubscriberRepository.js";
import type {
  DailyCount,
  SubmissionRepository,
  SubmissionStats,
} from "../../../domain/repositories/submissions/SubmissionRepository.js";

/** Collection dont le tableau de bord compte les éléments. */
export interface CountableCollection {
  countByStatus(): Promise<Record<PublicationStatus, number>>;
}

const TREND_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** Complète les jours sans demande pour obtenir une série continue de `days` points. */
function dailyTrend(counts: DailyCount[], from: Date, days: number): DailyCount[] {
  const byDate = new Map(counts.map((row) => [row.date, row.count]));
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(from.getTime() + index * DAY_MS).toISOString().slice(0, 10);
    return { date, count: byDate.get(date) ?? 0 };
  });
}

export interface Dashboard {
  /** Éléments publiés et brouillons de chaque collection. */
  content: Record<string, Record<PublicationStatus, number>>;
  /** Absents si le rôle de l'utilisateur ne donne pas accès aux demandes reçues. */
  submissions: (SubmissionStats & { latest: Submission[]; trend: DailyCount[] }) | null;
  newsletter: { activeSubscribers: number } | null;
}

/** Vue d'ensemble de la page d'accueil du back-office, adaptée aux droits de l'utilisateur. */
export class GetDashboardUseCase {
  private readonly collections: Record<string, CountableCollection>;
  private readonly submissions: SubmissionRepository;
  private readonly subscribers: SubscriberRepository;

  constructor(
    collections: Record<string, CountableCollection>,
    submissions: SubmissionRepository,
    subscribers: SubscriberRepository,
  ) {
    this.collections = collections;
    this.submissions = submissions;
    this.subscribers = subscribers;
  }

  async execute(viewer: User): Promise<Dashboard> {
    const content: Dashboard["content"] = {};
    for (const [name, collection] of Object.entries(this.collections)) {
      content[name] = await collection.countByStatus();
    }

    const inbox = can(viewer.role, "inbox.manage");
    const audience = can(viewer.role, "audience.manage");
    // Série continue sur 30 jours, aujourd'hui inclus : les jours sans demande valent zéro.
    const trendFrom = startOfUtcDay(new Date(Date.now() - (TREND_DAYS - 1) * DAY_MS));
    return {
      content,
      submissions: inbox
        ? {
            ...(await this.submissions.stats()),
            latest: (await this.submissions.list({}, { page: 1, pageSize: 5 })).items,
            trend: dailyTrend(await this.submissions.countPerDay(trendFrom), trendFrom, TREND_DAYS),
          }
        : null,
      newsletter: audience ? { activeSubscribers: await this.subscribers.countActive() } : null,
    };
  }
}
