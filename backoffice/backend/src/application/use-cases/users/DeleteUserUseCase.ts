import { cannotManageRole, cannotModifySelf, lastSuperAdmin, userNotFound } from "../../../domain/errors/DomainError.js";
import { canManageRole } from "../../../domain/entities/users/Permissions.js";
import type { User } from "../../../domain/entities/users/User.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";

export class DeleteUserUseCase {
  private readonly users: UserRepository;

  constructor(users: UserRepository) {
    this.users = users;
  }

  /** `actor` est l'administrateur qui effectue la suppression. Les sessions de l'utilisateur sont supprimées avec lui. */
  async execute(actor: User, id: string): Promise<void> {
    if (actor.id === id) throw cannotModifySelf();

    const user = await this.users.findById(id);
    if (!user) throw userNotFound();

    if (!canManageRole(actor.role, user.role)) throw cannotManageRole();
    if (user.role === "super_admin" && user.isActive && (await this.users.countActiveSuperAdmins()) <= 1) {
      throw lastSuperAdmin();
    }

    await this.users.delete(id);
  }
}
