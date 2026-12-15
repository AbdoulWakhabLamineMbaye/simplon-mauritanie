import { googleAccountNotAllowed } from "../../../domain/errors/DomainError.js";
import {
  ALLOWED_EMAIL_DOMAIN,
  isAllowedEmail,
  normalizeEmail,
  type User,
} from "../../../domain/entities/users/User.js";
import type { SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import type { GoogleIdTokenVerifier } from "../../../domain/services/security/GoogleOAuth.js";
import { openSession } from "./openSession.js";

export interface LoginWithGoogleResult {
  user: User;
  token: string;
  expiresAt: Date;
}

/**
 * Connexion par Google, réservée aux comptes existants de l'organisation : l'e-mail doit être
 * vérifié par Google et appartenir au domaine autorisé, et le compte doit déjà exister, être
 * actif et activé (mêmes conditions que la connexion par mot de passe). Aucun compte n'est créé ici.
 */
export class LoginWithGoogleUseCase {
  private readonly users: UserRepository;
  private readonly sessions: SessionRepository;
  private readonly verifier: GoogleIdTokenVerifier;
  private readonly sessionTtlMs: number;

  constructor(
    users: UserRepository,
    sessions: SessionRepository,
    verifier: GoogleIdTokenVerifier,
    sessionTtlMs: number,
  ) {
    this.users = users;
    this.sessions = sessions;
    this.verifier = verifier;
    this.sessionTtlMs = sessionTtlMs;
  }

  async execute(idToken: string, expectedNonce?: string | undefined): Promise<LoginWithGoogleResult> {
    const identity = await this.verifier.verify(idToken, expectedNonce);
    // Le domaine de l'e-mail ne suffit pas : seul `hd` atteste un compte de l'organisation Google Workspace.
    if (
      !identity ||
      !identity.emailVerified ||
      identity.hostedDomain !== ALLOWED_EMAIL_DOMAIN ||
      !isAllowedEmail(identity.email)
    ) {
      throw googleAccountNotAllowed();
    }

    const user = await this.users.findByEmail(normalizeEmail(identity.email));
    if (!user || !user.isActive || !user.activatedAt) throw googleAccountNotAllowed();

    const session = await openSession(this.sessions, user.id, this.sessionTtlMs);
    return { user, ...session };
  }
}
