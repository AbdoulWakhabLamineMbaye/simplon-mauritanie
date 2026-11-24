import { randomUUID } from "node:crypto";
import type { User } from "../../domain/entities/users/User.js";
import { hashPassword } from "../../utils/crypto.js";

export const TEST_PASSWORD = "mot-de-passe-de-test";

let passwordHash: Promise<string> | undefined;
let sequence = 0;

/** Utilisateur de test dont le mot de passe est `TEST_PASSWORD` (éditeur actif et activé par défaut). */
export async function buildUser(overrides: Partial<User> = {}): Promise<User> {
  // L'empreinte est calculée une seule fois : scrypt est volontairement lent.
  passwordHash ??= hashPassword(TEST_PASSWORD);
  sequence += 1;
  const now = new Date();
  return {
    id: randomUUID(),
    email: `utilisateur${sequence}@simplon.co`,
    firstName: "Awa",
    lastName: `Ndiaye${sequence}`,
    phone: "+22236000000",
    photo: null,
    passwordHash: await passwordHash,
    role: "editor",
    isActive: true,
    activatedAt: now,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}
