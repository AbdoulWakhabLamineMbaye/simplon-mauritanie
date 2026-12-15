import type { RequestHandler } from "express";
import type { RecordActivityUseCase } from "../../../application/use-cases/activity/RecordActivityUseCase.js";
import type { ActivityEntityType } from "../../../domain/entities/activity/ActivityLog.js";
import type { User } from "../../../domain/entities/users/User.js";
import { logger } from "../../../utils/logger.js";
import { activityLabel, describeActivity, entityFromResponse, FIXED_LABELS } from "../activity/activityTargets.js";

/** Lit en base l'élément visé par une suppression, avant qu'elle n'ait lieu, pour garder son nom au journal. */
export type ActivityEntityResolver = (entityType: ActivityEntityType, id: string) => Promise<unknown>;

/**
 * Inscrit au journal d'activité chaque modification réussie faite depuis le back-office (ajout, modification,
 * suppression, restauration…) et chaque connexion, au nom de l'utilisateur connecté. Un seul point de passage
 * pour toutes les rubriques. Une panne du journal ne fait jamais échouer la requête elle-même.
 */
export function recordActivity(record: RecordActivityUseCase, resolveEntity: ActivityEntityResolver): RequestHandler {
  return async (req, res, next) => {
    const target = describeActivity(req.method, req.path);
    if (!target) {
      next();
      return;
    }

    // Une fois supprimé, l'élément n'est plus lisible : son nom est relevé avant.
    let labelBeforeDeletion = "";
    if (target.action === "delete" && target.entityId) {
      try {
        labelBeforeDeletion = activityLabel(target.entityType, await resolveEntity(target.entityType, target.entityId));
      } catch (cause) {
        logger.error("Lecture de l'élément supprimé pour le journal impossible :", cause);
      }
    }

    // Le nom d'un élément créé ou modifié se lit dans la réponse.
    let responseBody: unknown;
    const json = res.json.bind(res);
    res.json = (body: unknown) => {
      responseBody = body;
      return json(body);
    };

    res.on("finish", () => {
      // Les redirections comptent aussi : le retour de Google en est une. Un échec n'a pas d'acteur.
      if (res.statusCode < 200 || res.statusCode >= 400) return;
      // L'utilisateur est posé par les gardes de route, par la connexion ou par l'activation de son compte.
      const actor = res.locals["user"] as User | undefined;
      if (!actor) return;

      // Action sur son propre compte : l'élément est l'utilisateur lui-même.
      const selfAction = ["profile", "password", "session"].includes(target.entityType) || target.action === "activate";
      const entity = target.action === "activate" ? actor : entityFromResponse(responseBody);
      const entityId = target.entityId ?? (selfAction ? actor.id : idOf(entity));
      const entityLabel =
        FIXED_LABELS[target.entityType] ??
        (labelBeforeDeletion || activityLabel(target.entityType, entity) || (entityId ? `#${entityId.slice(0, 8)}` : ""));
      const tracksIp = target.action === "login" || target.action === "logout";

      record
        .execute({
          actor,
          action: target.action,
          entityType: target.entityType,
          entityId,
          entityLabel,
          ipAddress: tracksIp ? (req.ip ?? null) : null,
        })
        .catch((cause: unknown) => logger.error("Inscription au journal d'activité impossible :", cause));
    });

    next();
  };
}

function idOf(entity: unknown): string | null {
  if (typeof entity !== "object" || entity === null || !("id" in entity)) return null;
  return typeof entity.id === "string" ? entity.id : null;
}
