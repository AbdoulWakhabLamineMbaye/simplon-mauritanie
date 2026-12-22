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

/** Empreinte comparable de l'état d'un éditeur (valeurs + statut de publication), pour détecter les modifications non enregistrées. */
export function formStateSnapshot(values: FormValues, status: string): string {
  return JSON.stringify([values, status]);
}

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

const isFilledText = (value: unknown) => typeof value === "string" && value.trim() !== "";

/**
 * Un bloc est rempli si son paragraphe a une accroche ou un texte, ou si chaque point de sa liste
 * l'est : l'API refuse un point vide (`richBlockSchema`).
 */
function isFilledBlock(block: unknown): boolean {
  if (typeof block !== "object" || block === null) return false;
  const record = block as Record<string, unknown>;
  if (record["type"] === "list") {
    const items = record["items"];
    return Array.isArray(items) && items.length > 0 && items.every(isFilledText);
  }
  return isFilledText(record["lead"]) || isFilledText(record["text"]);
}

/** Message d'un champ obligatoire vide, précisant le cas d'une liste ou d'un contenu aux éléments vides. */
function requiredMessage(field: FormField, value: unknown): string {
  if (Array.isArray(value) && value.length > 0) {
    if (field.type === "strings") return "Chaque élément doit être rempli.";
    if (field.type === "richtext") return "Chaque bloc doit contenir du texte.";
  }
  return "Ce champ est obligatoire.";
}

/** Vrai si la valeur remplit le champ (un booléen est toujours considéré comme rempli). */
function isFilled(field: FormField, value: unknown): boolean {
  switch (field.type) {
    case "boolean":
      return true;
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "strings":
      return Array.isArray(value) && value.some(isFilledText);
    case "richtext":
      return Array.isArray(value) && value.some(isFilledBlock);
    case "images":
    case "list":
      return Array.isArray(value) && value.length > 0;
    default:
      return isFilledText(value);
  }
}

/**
 * Valide les champs obligatoires et les bornes des nombres avant l'envoi à l'API.
 * Les chemins des erreurs (`champ`, `liste.0.champ`) correspondent aux clés de `FormValues`,
 * pour que `FieldsForm` affiche chaque message sous le champ fautif.
 */
export function validateFields(fields: FormField[], values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const value = values[field.name];
    if (field.required && !isFilled(field, value)) {
      errors[field.name] = requiredMessage(field, value);
      continue;
    }
    if (field.type === "number" && typeof value === "number") {
      if (field.min !== undefined && value < field.min) {
        errors[field.name] = `La valeur doit être supérieure ou égale à ${field.min}.`;
      } else if (field.max !== undefined && value > field.max) {
        errors[field.name] = `La valeur doit être inférieure ou égale à ${field.max}.`;
      }
    }
    if (field.type === "strings" && Array.isArray(value) && !value.every(isFilledText)) {
      errors[field.name] = "Chaque élément doit être rempli.";
    }
    if (field.type === "richtext" && Array.isArray(value) && !value.every(isFilledBlock)) {
      errors[field.name] = "Chaque bloc doit contenir du texte.";
    }
    if (field.type === "list" && Array.isArray(value)) {
      for (const [index, item] of value.entries()) {
        const itemErrors = validateFields(field.fields, item as FormValues);
        for (const [name, message] of Object.entries(itemErrors)) {
          errors[`${field.name}.${index}.${name}`] = message;
        }
      }
    }
  }
  return errors;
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
