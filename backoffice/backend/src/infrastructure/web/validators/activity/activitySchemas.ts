import { z } from "zod";
import { EXPORT_FORMATS } from "../../../../application/shared/export.js";
import { ACTIVITY_ACTIONS, ACTIVITY_ENTITY_TYPES } from "../../../../domain/entities/activity/ActivityLog.js";
import { dateTime } from "../shared/fields.js";

const criteria = {
  actorId: z.uuid().optional(),
  action: z.enum(ACTIVITY_ACTIONS).optional(),
  entityType: z.enum(ACTIVITY_ENTITY_TYPES).optional(),
  from: dateTime.optional(),
  to: dateTime.optional(),
};

export const activityFilterSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
  ...criteria,
});

export const activityExportSchema = z.object({ format: z.enum(EXPORT_FORMATS).default("xlsx"), ...criteria });
