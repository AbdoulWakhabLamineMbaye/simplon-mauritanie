import {
  cannotModifySelf,
  emailAlreadyExists,
  emailDomainNotAllowed,
  invalidPassword,
  invalidPhone,
  cannotManageRole,
  lastSuperAdmin,
  userNotFound,
} from "../../../domain/errors/DomainError.js";
import { isValidPassword } from "../../../domain/entities/users/Password.js";
import { normalizePhone } from "../../../domain/entities/users/Phone.js";
import { canManageRole } from "../../../domain/entities/users/Permissions.js";
import { isAllowedEmail, normalizeEmail, type User, type UserRole } from "../../../domain/entities/users/User.js";
import type { SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";
import type { UserChanges, UserRepository } from "../../../domain/repositories/users/UserRepository.js";
import { hashPassword } from "../../../utils/crypto.js";

export interface UpdateUserInput {
  email?: string | undefined;
  firstName?: string | undefined;
  lastName?: string | undefined;
  phone?: string | undefined;
  password?: string | undefined;
  role?: UserRole | undefined;
  isActive?: boolean | undefined;
}

export class UpdateUserUseCase {
  private readonly users: UserRepository;
  private readonly sessions: SessionRepository;

  constructor(users: UserRepository, sessions: SessionRepository) {
    this.users = users;
    this.sessions = sessions;
  }

  /** `actor` est l'administrateur qui effectue la modification. */
  async execute(actor: User, id: string, input: UpdateUserInput): Promise<User> {
    const user = await this.users.findById(id);
    if (!user) throw userNotFound();

    const role = input.role ?? user.role;
    const isActive = input.isActive ?? user.isActive;
    // Un administrateur ne touche pas à un compte super administrateur et n'attribue pas ce rôle.
    if (!canManageRole(actor.role, user.role) || !canManageRole(actor.role, role)) throw cannotManageRole();
    // Personne ne change son propre rôle ni ne désactive son propre compte : un autre administrateur doit le faire.
    if (actor.id === id && (role !== user.role || !isActive)) throw cannotModifySelf();

    const wasActiveSuperAdmin = user.role === "super_admin" && user.isActive;
    const losesSuperAdminAccess = wasActiveSuperAdmin && !(role === "super_admin" && isActive);
    if (losesSuperAdminAccess && (await this.users.countActiveSuperAdmins()) <= 1) throw lastSuperAdmin();

    const changes: UserChanges = {};
    if (input.email !== undefined) {
      const email = normalizeEmail(input.email);
      if (email !== user.email) {
        if (!isAllowedEmail(email)) throw emailDomainNotAllowed();
        if (await this.users.findByEmail(email)) throw emailAlreadyExists();
        changes.email = email;
      }
    }
    if (input.firstName !== undefined && input.firstName !== user.firstName) changes.firstName = input.firstName;
    if (input.lastName !== undefined && input.lastName !== user.lastName) changes.lastName = input.lastName;
    if (input.phone !== undefined) {
      const phone = normalizePhone(input.phone);
      if (!phone) throw invalidPhone();
      if (phone !== user.phone) changes.phone = phone;
    }
    if (input.password !== undefined) {
      if (!isValidPassword(input.password)) throw invalidPassword();
      changes.passwordHash = await hashPassword(input.password);
    }
    if (role !== user.role) changes.role = role;
    if (isActive !== user.isActive) changes.isActive = isActive;

    if (Object.keys(changes).length === 0) return user;

    const updated = await this.users.update(id, changes);

    // Un mot de passe changé ou un compte désactivé ferme toutes les sessions ouvertes de cet utilisateur.
    if (changes.passwordHash !== undefined || changes.isActive === false) {
      await this.sessions.deleteByUserId(id);
    }

    return updated;
  }
}
