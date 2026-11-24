import type { PasswordReset } from "../../entities/users/PasswordReset.js";

export interface NewPasswordReset {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
}

export interface PasswordResetRepository {
  create(reset: NewPasswordReset): Promise<PasswordReset>;
  findByTokenHash(tokenHash: string): Promise<PasswordReset | null>;
  deleteByUserId(userId: string): Promise<void>;
  deleteExpired(now: Date): Promise<void>;
}
