import {
  cannotManageRole,
  emailAlreadyExists,
  emailDomainNotAllowed,
  emailNotSent,
  invalidPhone,
} from "../../../domain/errors/DomainError.js";
import { canManageRole } from "../../../domain/entities/users/Permissions.js";
import { normalizePhone } from "../../../domain/entities/users/Phone.js";
import { isAllowedEmail, normalizeEmail, type User, type UserRole } from "../../../domain/entities/users/User.js";
import type { AccountActivationRepository } from "../../../domain/repositories/users/AccountActivationRepository.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import type { AccountMailer } from "../../../domain/services/users/AccountMailer.js";
import { hashPassword } from "../../../utils/crypto.js";
import { logger } from "../../../utils/logger.js";
import { generateSessionToken } from "../../../utils/tokenGenerator.js";
import { issueInvitation } from "./issueInvitation.js";

export interface CreateUserInput {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
}

export class CreateUserUseCase {
  private readonly users: UserRepository;
  private readonly activations: AccountActivationRepository;
  private readonly mailer: AccountMailer;

  constructor(users: UserRepository, activations: AccountActivationRepository, mailer: AccountMailer) {
    this.users = users;
    this.activations = activations;
    this.mailer = mailer;
  }

  /**
   * Crée le compte en attente d'activation et envoie à son titulaire un lien pour choisir son mot de passe.
   * Personne ne connaît de mot de passe pour ce compte d'ici là : il ne peut pas encore se connecter.
   */
  async execute(actor: User, input: CreateUserInput): Promise<User> {
    if (!canManageRole(actor.role, input.role)) throw cannotManageRole();
    const email = normalizeEmail(input.email);
    if (!isAllowedEmail(email)) throw emailDomainNotAllowed();

    const phone = normalizePhone(input.phone);
    if (!phone) throw invalidPhone();

    if (await this.users.findByEmail(email)) throw emailAlreadyExists();

    const user = await this.users.create({
      email,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      phone,
      photo: null,
      // Empreinte d'un secret aléatoire jeté aussitôt : aucun mot de passe ne correspond.
      passwordHash: await hashPassword(generateSessionToken()),
      role: input.role,
      isActive: true,
      activatedAt: null,
    });

    try {
      await issueInvitation(user, this.activations, this.mailer);
    } catch (cause) {
      // Sans e-mail, personne ne peut activer le compte : on ne laisse pas un compte inutilisable en base.
      logger.error(`Envoi du lien d'activation à ${user.email} impossible :`, cause);
      await this.users.delete(user.id);
      throw emailNotSent();
    }

    return user;
  }
}
