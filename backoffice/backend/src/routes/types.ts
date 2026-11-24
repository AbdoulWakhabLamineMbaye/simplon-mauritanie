import type { Guards } from "../infrastructure/web/middlewares/authenticate.js";

/** Gardes de route : session obligatoire, ou permission (voir domain/entities/users/Permissions.ts). */
export type RouteGuards = Guards;
