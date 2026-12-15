import { sessionExpired, wrongCurrentPassword } from "../../../domain/errors/DomainError.js";
import { isAllowedEmail } from "../../../domain/entities/users/User.js";
import type { SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import { sha256Hex, verifyPassword } from "../../../utils/crypto.js";

/**
 * Reconnexion avant l'expiration de la session : le mot de passe est revérifié, puis la session
 * en cours est prolongée d'une durée pleine. La page ouverte (et sa saisie) n'est jamais quittée.
 */
export class RefreshSessionUseCase {
  private readonly users: UserRepository;
  private readonly sessions: SessionRepository;
  private readonly sessionTtlMs: number;

  constructor(users: UserRepository, sessions: SessionRepository, sessionTtlMs: number) {
    this.users = users;
    this.sessions = sessions;
    this.sessionTtlMs = sessionTtlMs;
  }

  async execute(token: string | undefined, password: string): Promise<{ expiresAt: Date }> {
    if (!token) throw sessionExpired();

    const tokenHash = sha256Hex(token);
    const session = await this.sessions.findByTokenHash(tokenHash);
    if (!session || session.expiresAt <= new Date()) throw sessionExpired();

    const user = await this.users.findById(session.userId);
    if (!user || !user.isActive || !user.activatedAt || !isAllowedEmail(user.email)) {
      throw sessionExpired();
    }
    if (!(await verifyPassword(password, user.passwordHash))) throw wrongCurrentPassword();

    const expiresAt = new Date(Date.now() + this.sessionTtlMs);
    await this.sessions.updateExpiry(tokenHash, expiresAt);
    return { expiresAt };
  }
}
