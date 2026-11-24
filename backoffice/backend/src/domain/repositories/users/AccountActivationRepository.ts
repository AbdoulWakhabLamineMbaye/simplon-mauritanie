import type { AccountActivation } from "../../entities/users/AccountActivation.js";

export interface NewAccountActivation {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
}

export interface AccountActivationRepository {
  create(activation: NewAccountActivation): Promise<AccountActivation>;
  findByTokenHash(tokenHash: string): Promise<AccountActivation | null>;
  deleteByUserId(userId: string): Promise<void>;
  deleteExpired(now: Date): Promise<void>;
}
