/** Règle des mots de passe, la même que l'API (domain/entities/users/Password.ts). */

export const PASSWORD_RULE =
  "8 caractères minimum, avec au moins une majuscule, un chiffre et un caractère spécial";

export interface PasswordCriterion {
  id: "length" | "uppercase" | "digit" | "special";
  label: string;
  met: boolean;
}

/**
 * Chaque critère de la règle, rempli ou non : l'indicateur visuel les allume un à un
 * pendant la saisie, et `isValidPassword` exige qu'ils le soient tous.
 */
export function passwordCriteria(password: string): PasswordCriterion[] {
  return [
    {
      id: "length",
      label: "8 à 128 caractères",
      met: password.length >= 8 && password.length <= 128,
    },
    { id: "uppercase", label: "Une majuscule", met: /\p{Lu}/u.test(password) },
    { id: "digit", label: "Un chiffre", met: /\d/.test(password) },
    { id: "special", label: "Un caractère spécial", met: /[^\p{L}\d]/u.test(password) },
  ];
}

export function isValidPassword(password: string) {
  return passwordCriteria(password).every((criterion) => criterion.met);
}
