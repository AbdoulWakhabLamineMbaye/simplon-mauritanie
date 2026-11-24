import type { RequestHandler, Response } from "express";
import type { GetSessionUserUseCase } from "../../../application/use-cases/users/GetSessionUserUseCase.js";
import { can, type Permission } from "../../../domain/entities/users/Permissions.js";
import type { User } from "../../../domain/entities/users/User.js";
import { readSessionToken } from "../sessionCookie.js";
import { HttpError } from "./errorHandler.js";

const UNAUTHENTICATED = () =>
  new HttpError(401, "UNAUTHENTICATED", "Vous n'êtes pas connecté ou votre session a expiré. Reconnectez-vous.");

/** Utilisateur authentifié de la requête. À n'appeler que derrière `requireSession` ou `requirePermission`. */
export function currentUser(res: Response): User {
  const user = res.locals["user"] as User | undefined;
  if (!user) throw UNAUTHENTICATED();
  return user;
}

export interface Guards {
  /** Exige une session valide, quel que soit le rôle. */
  requireSession: RequestHandler;
  /** Exige une session valide et un rôle qui détient la permission (voir domain/entities/users/Permissions.ts). */
  requirePermission: (permission: Permission) => RequestHandler;
}

// Les droits sont vérifiés côté serveur à chaque requête protégée, indépendamment des menus du back-office.
export function createGuards(getSessionUser: GetSessionUserUseCase): Guards {
  const authenticate = async (token: string | undefined): Promise<User> => {
    const user = await getSessionUser.execute(token);
    if (!user) throw UNAUTHENTICATED();
    return user;
  };

  return {
    requireSession: async (req, res, next) => {
      res.locals["user"] = await authenticate(readSessionToken(req));
      next();
    },
    requirePermission: (permission) => async (req, res, next) => {
      const user = await authenticate(readSessionToken(req));
      if (!can(user.role, permission)) {
        throw new HttpError(403, "FORBIDDEN", "Votre rôle ne vous permet pas d'effectuer cette action.");
      }
      res.locals["user"] = user;
      next();
    },
  };
}
