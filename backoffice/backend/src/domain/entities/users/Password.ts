export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export const PASSWORD_RULE = `${PASSWORD_MIN_LENGTH} caractères minimum, avec au moins une majuscule, un chiffre et un caractère spécial`;

/** Règle des mots de passe du projet. Un caractère spécial est tout ce qui n'est ni une lettre ni un chiffre. */
export function isValidPassword(password: string): boolean {
  return (
    password.length >= PASSWORD_MIN_LENGTH &&
    password.length <= PASSWORD_MAX_LENGTH &&
    /\p{Lu}/u.test(password) &&
    /\d/.test(password) &&
    /[^\p{L}\d]/u.test(password)
  );
}
