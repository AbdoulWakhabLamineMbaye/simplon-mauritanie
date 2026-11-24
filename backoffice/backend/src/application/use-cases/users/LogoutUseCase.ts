import type { SessionRepository } from "../../../domain/repositories/users/SessionRepository.js";
import { sha256Hex } from "../../../utils/crypto.js";

export class LogoutUseCase {
  private readonly sessions: SessionRepository;

  constructor(sessions: SessionRepository) {
    this.sessions = sessions;
  }

  async execute(token: string | undefined): Promise<void> {
    if (token) await this.sessions.deleteByTokenHash(sha256Hex(token));
  }
}
