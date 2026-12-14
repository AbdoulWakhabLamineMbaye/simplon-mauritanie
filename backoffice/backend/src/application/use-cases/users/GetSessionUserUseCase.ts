import { isAllowedEmail, type User } from "../../../domain/entities/users/User.js";
import type { SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import { sha256Hex } from "../../../utils/crypto.js";

export class GetSessionUserUseCase {
  private readonly users: UserRepository;
  private readonly sessions: SessionRepository;

  constructor(users: UserRepository, sessions: SessionRepository) {
    this.users = users;
    this.sessions = sessions;
  }

  /** Retourne l'utilisateur de la session, ou `null` si le jeton est absent, inconnu, expiré, si le compte est désactivé ou si son adresse n'est plus autorisée. */
  async execute(token: string | undefined): Promise<User | null> {
    return (await this.findSession(token))?.user ?? null;
  }

  /** Session en cours et son expiration, ou `null` : l'expiration sert à avertir avant la coupure. */
  async findSession(token: string | undefined): Promise<{ user: User; expiresAt: Date } | null> {
    if (!token) return null;

    const session = await this.sessions.findByTokenHash(sha256Hex(token));
    if (!session || session.expiresAt.getTime() <= Date.now()) return null;

    // Le rôle et l'état du compte sont relus à chaque requête : une révocation prend effet immédiatement.
    const user = await this.users.findById(session.userId);
    return user?.isActive && isAllowedEmail(user.email)
      ? { user, expiresAt: session.expiresAt }
      : null;
  }
}
