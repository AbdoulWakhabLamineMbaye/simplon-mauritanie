import { randomUUID } from "node:crypto";
import { emailAlreadyExists, userNotFound } from "../domain/errors/DomainError.js";
import type { AccountActivation } from "../domain/entities/users/AccountActivation.js";
import type { PasswordReset } from "../domain/entities/users/PasswordReset.js";
import type { Session } from "../domain/entities/users/Session.js";
import type { User } from "../domain/entities/users/User.js";
import type {
  AccountActivationRepository,
  NewAccountActivation,
} from "../domain/repositories/users/AccountActivationRepository.js";
import type {
  NewPasswordReset,
  PasswordResetRepository,
} from "../domain/repositories/users/PasswordResetRepository.js";
import type { NewSession, SessionRepository } from "../domain/repositories/users/SessionRepository.js";
import type { NewUser, UserChanges, UserRepository } from "../domain/repositories/users/UserRepository.js";

export class InMemoryUserRepository implements UserRepository {
  readonly users = new Map<string, User>();

  constructor(users: User[] = []) {
    for (const user of users) this.users.set(user.id, user);
  }

  async findAll(): Promise<User[]> {
    return [...this.users.values()];
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    return [...this.users.values()].find((user) => user.email === email) ?? null;
  }

  async countActiveSuperAdmins(): Promise<number> {
    return (await this.findActiveAdmins()).filter((user) => user.role === "super_admin").length;
  }

  async findActiveAdmins(): Promise<User[]> {
    return [...this.users.values()].filter(
      (user) => (user.role === "super_admin" || user.role === "admin") && user.isActive && user.activatedAt,
    );
  }

  async create(newUser: NewUser): Promise<User> {
    if (await this.findByEmail(newUser.email)) throw emailAlreadyExists();
    const now = new Date();
    const user: User = { ...newUser, id: randomUUID(), createdAt: now, updatedAt: now };
    this.users.set(user.id, user);
    return user;
  }

  async update(id: string, changes: UserChanges): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw userNotFound();
    const updated: User = { ...user, ...changes, updatedAt: new Date() };
    this.users.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    if (!this.users.delete(id)) throw userNotFound();
  }
}

export class InMemoryPasswordResetRepository implements PasswordResetRepository {
  readonly resets = new Map<string, PasswordReset>();

  async create(newReset: NewPasswordReset): Promise<PasswordReset> {
    const reset: PasswordReset = { ...newReset, id: randomUUID(), createdAt: new Date() };
    this.resets.set(reset.tokenHash, reset);
    return reset;
  }

  async findByTokenHash(tokenHash: string): Promise<PasswordReset | null> {
    return this.resets.get(tokenHash) ?? null;
  }

  async deleteByUserId(userId: string): Promise<void> {
    for (const [tokenHash, reset] of this.resets) {
      if (reset.userId === userId) this.resets.delete(tokenHash);
    }
  }

  async deleteExpired(now: Date): Promise<void> {
    for (const [tokenHash, reset] of this.resets) {
      if (reset.expiresAt <= now) this.resets.delete(tokenHash);
    }
  }
}

export class InMemorySessionRepository implements SessionRepository {
  readonly sessions = new Map<string, Session>();

  async create(newSession: NewSession): Promise<Session> {
    const session: Session = { ...newSession, id: randomUUID(), createdAt: new Date() };
    this.sessions.set(session.tokenHash, session);
    return session;
  }

  async findByTokenHash(tokenHash: string): Promise<Session | null> {
    return this.sessions.get(tokenHash) ?? null;
  }

  async updateExpiry(tokenHash: string, expiresAt: Date): Promise<void> {
    const session = this.sessions.get(tokenHash);
    if (session) this.sessions.set(tokenHash, { ...session, expiresAt });
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    this.sessions.delete(tokenHash);
  }

  async deleteByUserId(userId: string): Promise<void> {
    for (const [tokenHash, session] of this.sessions) {
      if (session.userId === userId) this.sessions.delete(tokenHash);
    }
  }

  async deleteExpired(now: Date): Promise<void> {
    for (const [tokenHash, session] of this.sessions) {
      if (session.expiresAt <= now) this.sessions.delete(tokenHash);
    }
  }
}

export class InMemoryAccountActivationRepository implements AccountActivationRepository {
  readonly activations = new Map<string, AccountActivation>();

  async create(newActivation: NewAccountActivation): Promise<AccountActivation> {
    const activation: AccountActivation = { ...newActivation, id: randomUUID(), createdAt: new Date() };
    this.activations.set(activation.tokenHash, activation);
    return activation;
  }

  async findByTokenHash(tokenHash: string): Promise<AccountActivation | null> {
    return this.activations.get(tokenHash) ?? null;
  }

  async deleteByUserId(userId: string): Promise<void> {
    for (const [tokenHash, activation] of this.activations) {
      if (activation.userId === userId) this.activations.delete(tokenHash);
    }
  }

  async deleteExpired(now: Date): Promise<void> {
    for (const [tokenHash, activation] of this.activations) {
      if (activation.expiresAt <= now) this.activations.delete(tokenHash);
    }
  }
}
