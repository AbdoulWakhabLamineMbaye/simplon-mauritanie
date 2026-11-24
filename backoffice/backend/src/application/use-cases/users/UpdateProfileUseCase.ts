import { invalidPhone, userNotFound } from "../../../domain/errors/DomainError.js";
import { normalizePhone } from "../../../domain/entities/users/Phone.js";
import type { User } from "../../../domain/entities/users/User.js";
import type { UserChanges, UserRepository } from "../../../domain/repositories/users/UserRepository.js";

/** Ce que chacun peut changer sur son propre compte. L'e-mail et le rôle restent du ressort des administrateurs. */
export interface UpdateProfileInput {
  firstName?: string | undefined;
  lastName?: string | undefined;
  phone?: string | undefined;
  /** Chemin de la photo, ou `null` pour la retirer. */
  photo?: string | null | undefined;
}

export class UpdateProfileUseCase {
  private readonly users: UserRepository;

  constructor(users: UserRepository) {
    this.users = users;
  }

  async execute(userId: string, input: UpdateProfileInput): Promise<User> {
    const user = await this.users.findById(userId);
    if (!user) throw userNotFound();

    const changes: UserChanges = {};
    if (input.firstName !== undefined && input.firstName !== user.firstName) changes.firstName = input.firstName;
    if (input.lastName !== undefined && input.lastName !== user.lastName) changes.lastName = input.lastName;
    if (input.phone !== undefined) {
      const phone = normalizePhone(input.phone);
      if (!phone) throw invalidPhone();
      if (phone !== user.phone) changes.phone = phone;
    }
    if (input.photo !== undefined && input.photo !== user.photo) changes.photo = input.photo;

    return Object.keys(changes).length === 0 ? user : this.users.update(userId, changes);
  }
}
