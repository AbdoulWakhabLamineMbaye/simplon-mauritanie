import {
  accountDisabled,
  accountNotActivated,
  accountNotFound,
  emailDomainNotAllowed,
  passwordResetEmailNotSent,
} from "../../../domain/errors/DomainError.js";
import { PASSWORD_RESET_TTL_MS } from "../../../domain/entities/users/PasswordReset.js";
import { isAllowedEmail, normalizeEmail } from "../../../domain/entities/users/User.js";
import type { PasswordResetRepository } from "../../../domain/repositories/users/PasswordResetRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import type { AccountMailer } from "../../../domain/services/users/AccountMailer.js";
import { sha256Hex } from "../../../utils/crypto.js";
import { logger } from "../../../utils/logger.js";
import { generateSessionToken } from "../../../utils/tokenGenerator.js";

export class RequestPasswordResetUseCase {
  private readonly users: UserRepository;
  private readonly resets: PasswordResetRepository;
  private readonly mailer: AccountMailer;

  constructor(users: UserRepository, resets: PasswordResetRepository, mailer: AccountMailer) {
    this.users = users;
    this.resets = resets;
    this.mailer = mailer;
  }

  /**
   * Envoie un lien de réinitialisation au compte actif qui a cet e-mail. Les erreurs sont explicites
   * (compte inexistant, compte désactivé) : l'utilisateur doit savoir pourquoi il ne recevra rien.
   */
  async execute(rawEmail: string): Promise<void> {
    if (!isAllowedEmail(rawEmail)) throw emailDomainNotAllowed();

    const user = await this.users.findByEmail(normalizeEmail(rawEmail));
    if (!user) throw accountNotFound();
    if (!user.isActive) throw accountDisabled();
    if (!user.activatedAt) throw accountNotActivated();

    const now = new Date();
    await this.resets.deleteExpired(now);
    // Un seul lien valable à la fois : une nouvelle demande annule la précédente.
    await this.resets.deleteByUserId(user.id);

    const token = generateSessionToken();
    await this.resets.create({
      tokenHash: sha256Hex(token),
      userId: user.id,
      expiresAt: new Date(now.getTime() + PASSWORD_RESET_TTL_MS),
    });

    try {
      await this.mailer.sendPasswordReset({ to: user.email, firstName: user.firstName, token });
    } catch (cause) {
      // Sans e-mail, personne ne connaît le jeton : inutile de le garder en base.
      logger.error(`Envoi du lien de réinitialisation à ${user.email} impossible :`, cause);
      await this.resets.deleteByUserId(user.id);
      throw passwordResetEmailNotSent();
    }
  }
}
