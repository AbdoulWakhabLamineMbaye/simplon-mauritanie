import type { User } from "../../../domain/entities/users/User.js";
import type { UserRepository } from "../../../domain/repositories/users/UserRepository.js";

export class ListUsersUseCase {
  private readonly users: UserRepository;

  constructor(users: UserRepository) {
    this.users = users;
  }

  execute(): Promise<User[]> {
    return this.users.findAll();
  }
}
