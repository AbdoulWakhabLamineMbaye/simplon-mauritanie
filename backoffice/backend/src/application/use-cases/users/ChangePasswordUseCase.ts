import { invalidPassword, userNotFound, wrongCurrentPassword } from "../../../domain/errors/DomainError.js";
import { isValidPassword } from "../../../domain/entities/users/Password.js";
import type { SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import { hashPassword, verifyPassword } from "../../../utils/crypto.js";
import { openSession, type OpenedSession } from "./openSession.js";

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export class ChangePasswordUseCase {
  private readonly users: UserRepository;
  private readonly sessions: SessionRepository;
  private readonly sessionTtlMs: number;

  constructor(users: UserRepository, sessions: SessionRepository, sessionTtlMs: number) {
    this.users = users;
    this.sessions = sessions;
    this.sessionTtlMs = sessionTtlMs;
  }

  /**
   * Remplace le mot de passe de l'utilisateur connecté après avoir vérifié l'actuel. Toutes ses sessions
   * sont fermées (un autre appareil connecté avec l'ancien mot de passe perd l'accès), puis une nouvelle est
   * ouverte pour qu'il reste connecté là où il vient de le changer.
   */
  async execute(userId: string, input: ChangePasswordInput): Promise<OpenedSession> {
    const user = await this.users.findById(userId);
    if (!user) throw userNotFound();
    if (!(await verifyPassword(input.currentPassword, user.passwordHash))) throw wrongCurrentPassword();
    if (!isValidPassword(input.newPassword)) throw invalidPassword();

    await this.users.update(userId, { passwordHash: await hashPassword(input.newPassword) });
    await this.sessions.deleteByUserId(userId);
    return openSession(this.sessions, userId, this.sessionTtlMs);
  }
}
