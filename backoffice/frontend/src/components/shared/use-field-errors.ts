import { useState } from "react";

import { apiFieldErrors, withoutFieldErrors } from "@/lib/api/client";

/**
 * Erreurs de validation d'un formulaire : réception depuis l'API, effacement à la
 * saisie et câblage `aria-invalid` / `aria-describedby` (vers `FieldError`) des champs.
 * `prefix` sert à nommer les messages (`<prefix>-<champ>-error`) ; `fieldPrefix` retire
 * un préfixe des chemins renvoyés par l'API (ex. `content.` pour les sections).
 */
export function useFieldErrors(prefix = "", fieldPrefix?: string) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const errorId = (name: string) => (prefix ? `${prefix}-${name}-error` : `${name}-error`);

  return {
    errors,
    fromError: (cause: unknown, apiPrefix = fieldPrefix) =>
      setErrors(apiFieldErrors(cause, apiPrefix)),
    clear: (...names: string[]) => setErrors((current) => withoutFieldErrors(current, ...names)),
    reset: () => setErrors({}),
    replace: (next: Record<string, string>) => setErrors(next),
    set: (name: string, message: string) =>
      setErrors((current) => ({ ...current, [name]: message })),
    errorId,
    props: (name: string) => ({
      "aria-invalid": Boolean(errors[name]) || undefined,
      "aria-describedby": errors[name] ? errorId(name) : undefined,
    }),
  };
}
