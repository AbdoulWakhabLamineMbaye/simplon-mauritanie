import { emailDomainNotAllowed, invalidCredentials } from "../../../domain/errors/DomainError.js";
import { isAllowedEmail, normalizeEmail, type User } from "../../../domain/entities/users/User.js";
import type { SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import { hashPassword, verifyPassword } from "../../../utils/crypto.js";
import { generateSessionToken } from "../../../utils/tokenGenerator.js";
import { openSession } from "./openSession.js";

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  user: User;
  /** Jeton en clair, à remettre au client dans le cookie de session. Seule son empreinte est enregistrée. */
  token: string;
  expiresAt: Date;
}

export class LoginUseCase {
  private readonly users: UserRepository;
  private readonly sessions: SessionRepository;
  private readonly sessionTtlMs: number;
  // Empreinte factice vérifiée quand l'e-mail est inconnu, pour que le temps de réponse ne révèle pas son existence.
  private dummyHash: Promise<string> | undefined;

  constructor(users: UserRepository, sessions: SessionRepository, sessionTtlMs: number) {
    this.users = users;
    this.sessions = sessions;
    this.sessionTtlMs = sessionTtlMs;
  }

  async execute(input: LoginInput): Promise<LoginResult> {
    // La règle est publique (elle ne révèle pas si un compte existe) : le message peut être explicite.
    if (!isAllowedEmail(input.email)) throw emailDomainNotAllowed();

    const user = await this.users.findByEmail(normalizeEmail(input.email));

    this.dummyHash ??= hashPassword(generateSessionToken());
    const passwordMatches = await verifyPassword(input.password, user?.passwordHash ?? (await this.dummyHash));

    // Un compte pas encore activé n'a pas de mot de passe connu : il ne peut pas se connecter.
    if (!user || !passwordMatches || !user.isActive || !user.activatedAt) throw invalidCredentials();

    const { token, expiresAt } = await openSession(this.sessions, user.id, this.sessionTtlMs);
    return { user, token, expiresAt };
  }
}
