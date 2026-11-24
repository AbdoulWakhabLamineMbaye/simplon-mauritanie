import { randomUUID } from "node:crypto";
import type { Pool, RowDataPacket } from "mysql2/promise";
import type { SqlParams } from "../sql.js";
import type { ActivityAction, ActivityEntityType, ActivityLog } from "../../../domain/entities/activity/ActivityLog.js";
import type {
  ActivityLogCriteria,
  ActivityLogFilter,
  ActivityLogPage,
  ActivityLogRepository,
  NewActivityLog,
} from "../../../domain/repositories/activity/ActivityLogRepository.js";

interface ActivityLogRow extends RowDataPacket {
  id: string;
  actor_id: string | null;
  actor_name: string;
  actor_email: string;
  action: ActivityAction;
  entity_type: ActivityEntityType;
  entity_id: string | null;
  entity_label: string;
  ip_address: string | null;
  created_at: Date;
}

const COLUMNS =
  "id, actor_id, actor_name, actor_email, action, entity_type, entity_id, entity_label, ip_address, created_at";

function toActivityLog(row: ActivityLogRow): ActivityLog {
  return {
    id: row.id,
    actorId: row.actor_id,
    actorName: row.actor_name,
    actorEmail: row.actor_email,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    entityLabel: row.entity_label,
    ipAddress: row.ip_address,
    createdAt: row.created_at,
  };
}

// Les noms de colonnes viennent de cette fonction, jamais des données reçues.
function whereClause(criteria: ActivityLogCriteria): { where: string; params: SqlParams } {
  const conditions: string[] = [];
  const params: SqlParams = {};
  if (criteria.actorId) {
    conditions.push("actor_id = :actorId");
    params["actorId"] = criteria.actorId;
  }
  if (criteria.action) {
    conditions.push("action = :action");
    params["action"] = criteria.action;
  }
  if (criteria.entityType) {
    conditions.push("entity_type = :entityType");
    params["entityType"] = criteria.entityType;
  }
  if (criteria.from) {
    conditions.push("created_at >= :from");
    params["from"] = criteria.from;
  }
  if (criteria.to) {
    conditions.push("created_at <= :to");
    params["to"] = criteria.to;
  }
  return { where: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "", params };
}

export class MysqlActivityLogRepository implements ActivityLogRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(entry: NewActivityLog): Promise<ActivityLog> {
    const id = randomUUID();
    await this.pool.execute(
      `INSERT INTO activity_logs (id, actor_id, actor_name, actor_email, action, entity_type, entity_id, entity_label, ip_address)
       VALUES (:id, :actorId, :actorName, :actorEmail, :action, :entityType, :entityId, :entityLabel, :ipAddress)`,
      { id, ...entry },
    );
    const [rows] = await this.pool.execute<ActivityLogRow[]>(`SELECT ${COLUMNS} FROM activity_logs WHERE id = :id`, {
      id,
    });
    if (!rows[0]) throw new Error("L'entrée du journal créée est introuvable.");
    return toActivityLog(rows[0]);
  }

  async list(filter: ActivityLogFilter): Promise<ActivityLogPage> {
    const { where, params } = whereClause(filter);
    // LIMIT et OFFSET sont des entiers déjà validés : écrits dans la requête, ils évitent les limites
    // des requêtes préparées de MySQL sur ces deux clauses.
    const limit = Math.trunc(filter.limit);
    const offset = Math.trunc(filter.offset);
    const [rows] = await this.pool.execute<ActivityLogRow[]>(
      `SELECT ${COLUMNS} FROM activity_logs ${where} ORDER BY created_at DESC, id LIMIT ${limit} OFFSET ${offset}`,
      params,
    );
    const [totals] = await this.pool.execute<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM activity_logs ${where}`, params);
    return { items: rows.map(toActivityLog), total: Number(totals[0]?.["total"] ?? 0) };
  }

  async findAll(criteria: ActivityLogCriteria, max: number): Promise<ActivityLog[]> {
    const { where, params } = whereClause(criteria);
    const [rows] = await this.pool.execute<ActivityLogRow[]>(
      `SELECT ${COLUMNS} FROM activity_logs ${where} ORDER BY created_at DESC, id LIMIT ${Math.trunc(max)}`,
      params,
    );
    return rows.map(toActivityLog);
  }
}
