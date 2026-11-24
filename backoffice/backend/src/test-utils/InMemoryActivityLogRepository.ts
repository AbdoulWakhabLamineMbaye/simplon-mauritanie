import { randomUUID } from "node:crypto";
import type { ActivityLog } from "../domain/entities/activity/ActivityLog.js";
import type {
  ActivityLogCriteria,
  ActivityLogFilter,
  ActivityLogPage,
  ActivityLogRepository,
  NewActivityLog,
} from "../domain/repositories/activity/ActivityLogRepository.js";

export class InMemoryActivityLogRepository implements ActivityLogRepository {
  readonly entries: ActivityLog[] = [];

  async create(entry: NewActivityLog): Promise<ActivityLog> {
    const log: ActivityLog = { ...entry, id: randomUUID(), createdAt: new Date() };
    this.entries.push(log);
    return log;
  }

  async list(filter: ActivityLogFilter): Promise<ActivityLogPage> {
    const matching = this.matching(filter);
    return { items: matching.slice(filter.offset, filter.offset + filter.limit), total: matching.length };
  }

  async findAll(criteria: ActivityLogCriteria, max: number): Promise<ActivityLog[]> {
    return this.matching(criteria).slice(0, max);
  }

  private matching(criteria: ActivityLogCriteria): ActivityLog[] {
    return [...this.entries]
      .reverse()
      .filter(
        (entry) =>
          (!criteria.actorId || entry.actorId === criteria.actorId) &&
          (!criteria.action || entry.action === criteria.action) &&
          (!criteria.entityType || entry.entityType === criteria.entityType) &&
          (!criteria.from || entry.createdAt >= criteria.from) &&
          (!criteria.to || entry.createdAt <= criteria.to),
      );
  }
}
