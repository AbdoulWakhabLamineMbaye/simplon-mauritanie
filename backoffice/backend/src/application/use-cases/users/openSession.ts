import type { SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";
import { sha256Hex } from "../../../utils/crypto.js";
import { generateSessionToken } from "../../../utils/tokenGenerator.js";

export interface OpenedSession {
  /** Jeton en clair, à remettre au client dans le cookie de session. Seule son empreinte est enregistrée. */
  token: string;
  expiresAt: Date;
}

/** Ouvre une session pour l'utilisateur (connexion, activation du compte, changement de mot de passe). */
export async function openSession(sessions: SessionRepository, userId: string, ttlMs: number): Promise<OpenedSession> {
  const now = new Date();
  await sessions.deleteExpired(now);

  const token = generateSessionToken();
  const expiresAt = new Date(now.getTime() + ttlMs);
  await sessions.create({ tokenHash: sha256Hex(token), userId, expiresAt });
  return { token, expiresAt };
}
