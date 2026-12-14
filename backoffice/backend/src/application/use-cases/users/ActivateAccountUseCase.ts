import { invalidActivationToken, invalidPassword } from "../../../domain/errors/DomainError.js";
import { isValidPassword } from "../../../domain/entities/users/Password.js";
import type { User } from "../../../domain/entities/users/User.js";
import type { AccountActivationRepository } from "../../../domain/repositories/users/AccountActivationRepository.js";
import type { SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import { hashPassword, sha256Hex } from "../../../utils/crypto.js";
import { openSession } from "./openSession.js";

export interface ActivateAccountInput {
  /** Jeton en clair reçu par e-mail. */
  token: string;
  password: string;
}

export interface ActivateAccountResult {
  user: User;
  token: string;
  expiresAt: Date;
}

export class ActivateAccountUseCase {
  private readonly users: UserRepository;
  private readonly activations: AccountActivationRepository;
  private readonly sessions: SessionRepository;
  private readonly sessionTtlMs: number;

  constructor(
    users: UserRepository,
    activations: AccountActivationRepository,
    sessions: SessionRepository,
    sessionTtlMs: number,
  ) {
    this.users = users;
    this.activations = activations;
    this.sessions = sessions;
    this.sessionTtlMs = sessionTtlMs;
  }

  /** Compte encore activable avec ce jeton et son expiration, ou `null` : accueille la personne avant qu'elle choisisse son mot de passe. */
  async findPending(token: string): Promise<{ user: User; expiresAt: Date } | null> {
    const activation = await this.activations.findByTokenHash(sha256Hex(token));
    if (!activation || activation.expiresAt <= new Date()) return null;

    const user = await this.users.findById(activation.userId);
    return user && user.isActive && !user.activatedAt
      ? { user, expiresAt: activation.expiresAt }
      : null;
  }

  async findPendingUser(token: string): Promise<User | null> {
    return (await this.findPending(token))?.user ?? null;
  }

  /** Enregistre le mot de passe choisi, active le compte et ouvre aussitôt une session : la première connexion. */
  async execute(input: ActivateAccountInput): Promise<ActivateAccountResult> {
    if (!isValidPassword(input.password)) throw invalidPassword();

    const pending = await this.findPendingUser(input.token);
    if (!pending) throw invalidActivationToken();

    const user = await this.users.update(pending.id, {
      passwordHash: await hashPassword(input.password),
      activatedAt: new Date(),
    });
    // Le lien ne sert qu'une fois.
    await this.activations.deleteByUserId(user.id);

    const session = await openSession(this.sessions, user.id, this.sessionTtlMs);
    return { user, ...session };
  }
}
