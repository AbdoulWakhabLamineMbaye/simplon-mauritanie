import { userNotFound } from "../../../domain/errors/DomainError.js";
import type { User } from "../../../domain/entities/users/User.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";

export class GetUserUseCase {
  private readonly users: UserRepository;

  constructor(users: UserRepository) {
    this.users = users;
  }

  async execute(id: string): Promise<User> {
    const user = await this.users.findById(id);
    if (!user) throw userNotFound();
    return user;
  }
}
