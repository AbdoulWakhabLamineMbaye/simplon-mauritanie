// Modèle des champs de formulaire du back-office. Il prolonge celui des sections de pages (envoyé par l'API,
// voir SectionField) avec les types propres aux collections : listes de textes, galeries, corps d'article,
// dates et références. Un seul moteur de rendu (components/forms/FieldInput) sert les deux.

interface Base {
  name: string;
  label: string;
  required?: boolean | undefined;
  help?: string | undefined;
}

/** Listes déroulantes alimentées par l'API. */
export type ReferenceSource = "trainingCategories" | "trainings";

export type FormField =
  | (Base & { type: "text"; max?: number | undefined })
  | (Base & { type: "textarea"; max?: number | undefined; rows?: number })
  | (Base & {
      type:
        | "url"
        | "image"
        | "document"
        | "video"
        | "icon"
        | "boolean"
        | "date"
        | "datetime"
        | "richtext";
    })
  | (Base & { type: "number"; min?: number | undefined; max?: number | undefined })
  | (Base & { type: "select"; options: readonly { value: string; label: string }[] })
  | (Base & { type: "images" | "strings"; max?: number | undefined })
  | (Base & { type: "reference"; source: ReferenceSource })
  | (Base & { type: "list"; itemLabel: string; max: number; fields: FormField[] });

export type FormValues = Record<string, unknown>;

/** Valeur vide d'un champ, pour un formulaire de création. */
export function emptyValue(field: FormField): unknown {
  switch (field.type) {
    case "boolean":
      return false;
    case "number":
      return field.required ? 0 : null;
    case "images":
    case "strings":
    case "richtext":
    case "list":
      return [];
    default:
      return "";
  }
}

export function emptyValues(fields: FormField[]): FormValues {
  return Object.fromEntries(fields.map((field) => [field.name, emptyValue(field)]));
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Date ISO de l'API → valeur d'un champ `date` ou `datetime-local` (heure locale). */
export function toInputDate(value: unknown, type: "date" | "datetime"): string {
  if (typeof value !== "string" || !value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  if (type === "date") return value.slice(0, 10);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Valeur d'un champ date → valeur envoyée à l'API (`null` si vide). */
export function fromInputDate(value: string, type: "date" | "datetime"): string | null {
  if (!value) return null;
  return type === "date" ? value : new Date(value).toISOString();
}

/** Prépare des valeurs reçues de l'API pour le formulaire (dates notamment). */
export function toFormValues(fields: FormField[], source: Record<string, unknown>): FormValues {
  const values: FormValues = {};
  for (const field of fields) {
    const raw = source[field.name];
    if (field.type === "date" || field.type === "datetime")
      values[field.name] = toInputDate(raw, field.type);
    else values[field.name] = raw ?? emptyValue(field);
  }
  return values;
}

/** Prépare les valeurs du formulaire pour l'API. */
export function toApiValues(fields: FormField[], values: FormValues): FormValues {
  const output: FormValues = {};
  for (const field of fields) {
    const value = values[field.name];
    if (field.type === "date" || field.type === "datetime")
      output[field.name] = fromInputDate(String(value ?? ""), field.type);
    else if (field.type === "number")
      output[field.name] =
        value === "" || value === null || value === undefined ? null : Number(value);
    else output[field.name] = value;
  }
  return output;
}
