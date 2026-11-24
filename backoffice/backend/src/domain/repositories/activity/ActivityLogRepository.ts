import type { ActivityAction, ActivityEntityType, ActivityLog } from "../../entities/activity/ActivityLog.js";

export type NewActivityLog = Omit<ActivityLog, "id" | "createdAt">;

export interface ActivityLogCriteria {
  actorId?: string | undefined;
  action?: ActivityAction | undefined;
  entityType?: ActivityEntityType | undefined;
  /** Entrées à partir de / jusqu'à cette date (incluses). */
  from?: Date | undefined;
  to?: Date | undefined;
}

export interface ActivityLogFilter extends ActivityLogCriteria {
  limit: number;
  offset: number;
}

export interface ActivityLogPage {
  /** Du plus récent au plus ancien. */
  items: ActivityLog[];
  /** Nombre total d'entrées qui correspondent au filtre. */
  total: number;
}

export interface ActivityLogRepository {
  create(entry: NewActivityLog): Promise<ActivityLog>;
  list(filter: ActivityLogFilter): Promise<ActivityLogPage>;
  /** Toutes les entrées du filtre, du plus récent au plus ancien, pour un export (bornées à `max`). */
  findAll(criteria: ActivityLogCriteria, max: number): Promise<ActivityLog[]>;
}
