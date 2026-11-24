import { randomUUID } from "node:crypto";
import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { emailAlreadyExists, userNotFound } from "../../../domain/errors/DomainError.js";
import type { User, UserRole } from "../../../domain/entities/users/User.js";
import type { NewUser, UserChanges, UserRepository } from "../../../domain/repositories/users/UserRepository.js";

interface UserRow extends RowDataPacket {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  photo: string | null;
  password_hash: string;
  role: UserRole;
  is_active: number;
  activated_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

const COLUMNS =
  "id, email, first_name, last_name, phone, photo, password_hash, role, is_active, activated_at, created_at, updated_at";

// Colonnes modifiables : les noms viennent de cette liste, jamais des données reçues.
const UPDATABLE_COLUMNS = {
  email: "email",
  firstName: "first_name",
  lastName: "last_name",
  phone: "phone",
  photo: "photo",
  passwordHash: "password_hash",
  role: "role",
  isActive: "is_active",
  activatedAt: "activated_at",
} as const satisfies Record<keyof UserChanges, string>;

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    photo: row.photo,
    passwordHash: row.password_hash,
    role: row.role,
    isActive: row.is_active === 1,
    activatedAt: row.activated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function isDuplicateEntry(err: unknown): boolean {
  return typeof err === "object" && err !== null && "code" in err && err.code === "ER_DUP_ENTRY";
}

export class MysqlUserRepository implements UserRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findAll(): Promise<User[]> {
    const [rows] = await this.pool.execute<UserRow[]>(`SELECT ${COLUMNS} FROM users ORDER BY created_at, id`);
    return rows.map(toUser);
  }

  async findById(id: string): Promise<User | null> {
    const [rows] = await this.pool.execute<UserRow[]>(`SELECT ${COLUMNS} FROM users WHERE id = :id`, { id });
    return rows[0] ? toUser(rows[0]) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const [rows] = await this.pool.execute<UserRow[]>(`SELECT ${COLUMNS} FROM users WHERE email = :email`, {
      email,
    });
    return rows[0] ? toUser(rows[0]) : null;
  }

  async countActiveSuperAdmins(): Promise<number> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM users WHERE role = 'super_admin' AND is_active = TRUE AND activated_at IS NOT NULL",
    );
    return Number(rows[0]?.total ?? 0);
  }

  async findActiveAdmins(): Promise<User[]> {
    const [rows] = await this.pool.execute<UserRow[]>(
      `SELECT ${COLUMNS} FROM users
       WHERE role IN ('super_admin', 'admin') AND is_active = TRUE AND activated_at IS NOT NULL ORDER BY created_at, id`,
    );
    return rows.map(toUser);
  }

  async create(user: NewUser): Promise<User> {
    const id = randomUUID();
    try {
      await this.pool.execute(
        `INSERT INTO users (id, email, first_name, last_name, phone, photo, password_hash, role, is_active, activated_at)
         VALUES (:id, :email, :firstName, :lastName, :phone, :photo, :passwordHash, :role, :isActive, :activatedAt)`,
        { id, ...user },
      );
    } catch (err) {
      throw isDuplicateEntry(err) ? emailAlreadyExists() : err;
    }
    return this.getById(id);
  }

  async update(id: string, changes: UserChanges): Promise<User> {
    const assignments: string[] = [];
    const params: Record<string, string | boolean | Date | null> = { id };

    for (const key of Object.keys(UPDATABLE_COLUMNS) as (keyof UserChanges)[]) {
      const value = changes[key];
      if (value === undefined) continue;
      assignments.push(`${UPDATABLE_COLUMNS[key]} = :${key}`);
      params[key] = value;
    }

    if (assignments.length > 0) {
      try {
        await this.pool.execute(`UPDATE users SET ${assignments.join(", ")} WHERE id = :id`, params);
      } catch (err) {
        throw isDuplicateEntry(err) ? emailAlreadyExists() : err;
      }
    }
    return this.getById(id);
  }

  async delete(id: string): Promise<void> {
    // Les sessions de l'utilisateur partent avec lui (ON DELETE CASCADE).
    const [result] = await this.pool.execute<ResultSetHeader>("DELETE FROM users WHERE id = :id", { id });
    if (result.affectedRows === 0) throw userNotFound();
  }

  private async getById(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw userNotFound();
    return user;
  }
}
