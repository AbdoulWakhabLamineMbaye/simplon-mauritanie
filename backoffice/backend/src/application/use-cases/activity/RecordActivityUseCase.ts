import type { ActivityAction, ActivityEntityType, ActivityLog } from "../../../domain/entities/activity/ActivityLog.js";
import { displayName, type User } from "../../../domain/entities/users/User.js";
import type { ActivityLogRepository } from "../../../domain/repositories/activity/ActivityLogRepository.js";

export interface RecordActivityInput {
  actor: User;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityId: string | null;
  entityLabel: string;
  /** Adresse IP de l'auteur, retenue pour les connexions et déconnexions. */
  ipAddress?: string | null | undefined;
}

export class RecordActivityUseCase {
  private readonly logs: ActivityLogRepository;

  constructor(logs: ActivityLogRepository) {
    this.logs = logs;
  }

  /** Inscrit l'action au journal, avec le nom et l'e-mail de son auteur tels qu'ils sont aujourd'hui. */
  execute(input: RecordActivityInput): Promise<ActivityLog> {
    return this.logs.create({
      actorId: input.actor.id,
      actorName: displayName(input.actor),
      actorEmail: input.actor.email,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      // La colonne est limitée à 255 caractères.
      entityLabel: input.entityLabel.slice(0, 255),
      ipAddress: input.ipAddress?.slice(0, 45) ?? null,
    });
  }
}
