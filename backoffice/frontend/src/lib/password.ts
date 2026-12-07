/** Règle des mots de passe, la même que l'API (domain/entities/users/Password.ts). */

export const PASSWORD_RULE =
  "8 caractères minimum, avec au moins une majuscule, un chiffre et un caractère spécial";

export function isValidPassword(password: string) {
  return (
    password.length >= 8 &&
    password.length <= 128 &&
    /\p{Lu}/u.test(password) &&
    /\d/.test(password) &&
    /[^\p{L}\d]/u.test(password)
  );
}
