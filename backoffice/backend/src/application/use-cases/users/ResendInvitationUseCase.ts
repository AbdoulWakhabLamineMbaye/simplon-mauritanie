import {
  accountAlreadyActivated,
  accountDisabled,
  invitationNotSent,
  userNotFound,
} from "../../../domain/errors/DomainError.js";
import type { User } from "../../../domain/entities/users/User.js";
import type { AccountActivationRepository } from "../../../domain/repositories/users/AccountActivationRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import type { AccountMailer } from "../../../domain/services/users/AccountMailer.js";
import { logger } from "../../../utils/logger.js";
import { issueInvitation } from "./issueInvitation.js";

export class ResendInvitationUseCase {
  private readonly users: UserRepository;
  private readonly activations: AccountActivationRepository;
  private readonly mailer: AccountMailer;

  constructor(users: UserRepository, activations: AccountActivationRepository, mailer: AccountMailer) {
    this.users = users;
    this.activations = activations;
    this.mailer = mailer;
  }

  /** Envoie un nouveau lien d'activation à un compte qui n'est pas encore activé ; l'ancien lien ne vaut plus. */
  async execute(id: string): Promise<User> {
    const user = await this.users.findById(id);
    if (!user) throw userNotFound();
    if (user.activatedAt) throw accountAlreadyActivated();
    if (!user.isActive) throw accountDisabled();

    try {
      await issueInvitation(user, this.activations, this.mailer);
    } catch (cause) {
      logger.error(`Envoi du lien d'activation à ${user.email} impossible :`, cause);
      throw invitationNotSent();
    }
    return user;
  }
}
