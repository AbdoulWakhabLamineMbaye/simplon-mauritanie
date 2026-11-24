// Pays dont les numéros sont acceptés (équipe et formulaires publics), la Mauritanie en premier.
// `national` décrit le numéro sans l'indicatif, selon le plan de numérotation de chaque pays.
// Mauritanie : 8 chiffres, commençant par 2 (Chinguitel), 3 (Mattel) ou 4 (Mauritel et fixes).
export const PHONE_COUNTRIES = [
  { code: "MR", name: "Mauritanie", dialCode: "222", national: /^[234]\d{7}$/, example: "+222 36 12 34 56" },
  { code: "SN", name: "Sénégal", dialCode: "221", national: /^\d{9}$/, example: "+221 77 123 45 67" },
  { code: "ML", name: "Mali", dialCode: "223", national: /^\d{8}$/, example: "+223 70 12 34 56" },
  { code: "MA", name: "Maroc", dialCode: "212", national: /^[5-7]\d{8}$/, example: "+212 6 12 34 56 78" },
  { code: "FR", name: "France", dialCode: "33", national: /^[1-9]\d{8}$/, example: "+33 6 12 34 56 78" },
] as const;

export const DEFAULT_PHONE_COUNTRY = "MR";

/**
 * Retourne le numéro au format international compact ("+22236123456"), ou `null` s'il n'appartient pas
 * à l'un des pays acceptés. L'indicatif est obligatoire ("+222…" ou "00222…") ; espaces, points, tirets
 * et parenthèses sont ignorés.
 */
export function normalizePhone(input: string): string | null {
  const compact = input.replace(/[\s.()-]/g, "").replace(/^00/, "+");
  if (!/^\+\d+$/.test(compact)) return null;

  const digits = compact.slice(1);
  const country = PHONE_COUNTRIES.find(
    ({ dialCode, national }) => digits.startsWith(dialCode) && national.test(digits.slice(dialCode.length)),
  );
  return country ? compact : null;
}
