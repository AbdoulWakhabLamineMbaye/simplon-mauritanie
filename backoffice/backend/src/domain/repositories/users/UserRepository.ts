import type { User, UserRole } from "../../entities/users/User.js";

export interface NewUser {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  photo: string | null;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  activatedAt: Date | null;
}

export type UserChanges = Partial<NewUser>;

export interface UserRepository {
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  /** Super administrateurs qui peuvent se connecter (comptes actifs et activés) : il en faut toujours un. */
  countActiveSuperAdmins(): Promise<number>;
  /** Super administrateurs et administrateurs actifs et activés, destinataires des notifications. */
  findActiveAdmins(): Promise<User[]>;
  /** Lève `EMAIL_ALREADY_EXISTS` si l'e-mail est déjà pris. */
  create(user: NewUser): Promise<User>;
  /** Lève `USER_NOT_FOUND` si l'utilisateur n'existe pas, `EMAIL_ALREADY_EXISTS` si l'e-mail est déjà pris. */
  update(id: string, changes: UserChanges): Promise<User>;
  /** Lève `USER_NOT_FOUND` si l'utilisateur n'existe pas. */
  delete(id: string): Promise<void>;
}
