import { invalidPassword, invalidResetToken } from "../../../domain/errors/DomainError.js";
import { isValidPassword } from "../../../domain/entities/users/Password.js";
import type { PasswordResetRepository } from "../../../domain/repositories/users/PasswordResetRepository.js";
import type { SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import { hashPassword, sha256Hex } from "../../../utils/crypto.js";

export interface ResetPasswordInput {
  /** Jeton en clair reçu par e-mail. */
  token: string;
  password: string;
}

export class ResetPasswordUseCase {
  private readonly users: UserRepository;
  private readonly resets: PasswordResetRepository;
  private readonly sessions: SessionRepository;

  constructor(users: UserRepository, resets: PasswordResetRepository, sessions: SessionRepository) {
    this.users = users;
    this.resets = resets;
    this.sessions = sessions;
  }

  /** Expiration du lien encore valable, ou `null` : permet d'avertir avant qu'il n'expire (`null` dans tous les autres cas). */
  async findPendingExpiresAt(token: string): Promise<Date | null> {
    const reset = await this.resets.findByTokenHash(sha256Hex(token));
    if (!reset || reset.expiresAt <= new Date()) return null;

    const user = await this.users.findById(reset.userId);
    return user && user.isActive && user.activatedAt ? reset.expiresAt : null;
  }

  async execute(input: ResetPasswordInput): Promise<void> {
    if (!isValidPassword(input.password)) throw invalidPassword();

    const reset = await this.resets.findByTokenHash(sha256Hex(input.token));
    if (!reset || reset.expiresAt <= new Date()) throw invalidResetToken();

    const user = await this.users.findById(reset.userId);
    if (!user || !user.isActive || !user.activatedAt) throw invalidResetToken();

    await this.users.update(user.id, { passwordHash: await hashPassword(input.password) });
    // Le lien ne sert qu'une fois, et l'ancien mot de passe ne doit plus donner accès à aucune session ouverte.
    await this.resets.deleteByUserId(user.id);
    await this.sessions.deleteByUserId(user.id);
  }
}
