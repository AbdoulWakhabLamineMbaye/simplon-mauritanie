import { randomBytes, randomInt } from "node:crypto";
import { PASSWORD_MIN_LENGTH } from "../domain/entities/users/Password.js";

// 256 bits d'aléa : le jeton de session est impossible à deviner.
export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

// Sans caractères faciles à confondre (0/O, 1/l/I) : le mot de passe est recopié depuis un e-mail.
const UPPERCASE = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijkmnpqrstuvwxyz";
const DIGITS = "23456789";
const SPECIALS = "@#$%&*!?";
const ALL = UPPERCASE + LOWERCASE + DIGITS + SPECIALS;

function pick(alphabet: string): string {
  return alphabet.charAt(randomInt(alphabet.length));
}

/**
 * Mot de passe temporaire de 8 caractères conforme à la règle du projet (voir domain/entities/users/Password.ts) :
 * au moins une majuscule, une minuscule, un chiffre et un caractère spécial, à des positions aléatoires.
 */
export function generateTemporaryPassword(): string {
  const chars = [pick(UPPERCASE), pick(LOWERCASE), pick(DIGITS), pick(SPECIALS)];
  while (chars.length < PASSWORD_MIN_LENGTH) chars.push(pick(ALL));

  // Mélange de Fisher-Yates : les caractères imposés ne restent pas en tête.
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j]!, chars[i]!];
  }
  return chars.join("");
}
