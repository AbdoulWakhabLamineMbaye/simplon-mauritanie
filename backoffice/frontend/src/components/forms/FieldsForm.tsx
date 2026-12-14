import { useQuery } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useId } from "react";

import { move } from "./input-utils";
import {
  ImagesInput,
  MediaInput,
  ReorderButtons,
  RichBlocksInput,
  StringsInput,
} from "@/components/forms/inputs";
import { FieldError } from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { emptyValue, type FormField, type FormValues, type ReferenceSource } from "@/lib/fields";
import { ICON_NAMES } from "@/lib/icons";
import { referenceQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

const selectClass =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Liste déroulante alimentée par l'API (catégories de formations, formations). */
function ReferenceSelect({
  id,
  source,
  value,
  onChange,
  required = false,
  invalid = false,
  describedBy,
}: {
  id: string;
  source: ReferenceSource;
  value: string;
  onChange: (value: string) => void;
  required?: boolean | undefined;
  invalid?: boolean;
  describedBy?: string | undefined;
}) {
  const { data = [] } = useQuery(referenceQuery(source));
  return (
    <select
      id={id}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className={cn(selectClass, invalid && "border-destructive")}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{required ? "— Choisir —" : "— Aucune —"}</option>
      {data.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

/** Erreurs des sous-champs d'un élément de liste, préfixe retiré (`champ.2.titre` → `titre`). */
function scopedFieldErrors(
  errors: Record<string, string> | undefined,
  prefix: string,
): Record<string, string> | undefined {
  if (!errors) return undefined;
  const scoped = Object.fromEntries(
    Object.entries(errors)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, message]) => [key.slice(prefix.length), message]),
  );
  return Object.keys(scoped).length > 0 ? scoped : undefined;
}

/** Liste d'éléments structurés (chiffres, étapes, cartes…) : chaque élément reprend les sous-champs du modèle. */
function ListInput({
  field,
  value,
  onChange,
  errors,
  invalid = false,
}: {
  field: Extract<FormField, { type: "list" }>;
  value: FormValues[];
  onChange: (value: FormValues[]) => void;
  errors?: Record<string, string> | undefined;
  invalid?: boolean;
}) {
  return (
    <div className={cn("space-y-3", invalid && "rounded-xl ring-2 ring-destructive ring-offset-2")}>
      {value.map((item, index) => (
        <fieldset
          key={index}
          className={cn(
            "rounded-xl border border-border bg-background p-4",
            scopedFieldErrors(errors, `${field.name}.${index}.`) &&
              "border-destructive ring-2 ring-destructive ring-offset-2",
          )}
        >
          <div className="mb-3 flex items-center justify-between">
            <legend className="text-sm font-bold text-foreground">
              {field.itemLabel} {index + 1}
            </legend>
            <div className="flex">
              <ReorderButtons
                index={index}
                count={value.length}
                onMove={(to) => onChange(move(value, index, to))}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Retirer ${field.itemLabel.toLowerCase()} ${index + 1}`}
                onClick={() => onChange(value.filter((_, i) => i !== index))}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
          <FieldsForm
            fields={field.fields}
            values={item}
            errors={scopedFieldErrors(errors, `${field.name}.${index}.`)}
            onChange={(next) => onChange(value.map((current, i) => (i === index ? next : current)))}
            compact
          />
        </fieldset>
      ))}
      {value.length < field.max && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            onChange([
              ...value,
              Object.fromEntries(field.fields.map((sub) => [sub.name, emptyValue(sub)])),
            ])
          }
        >
          <Plus className="size-4" /> Ajouter : {field.itemLabel.toLowerCase()}
        </Button>
      )}
    </div>
  );
}

function FieldInput({
  field,
  value,
  onChange,
  id,
  invalid = false,
  describedBy,
  errors,
}: {
  field: FormField;
  value: unknown;
  onChange: (value: unknown) => void;
  id: string;
  invalid?: boolean;
  describedBy?: string | undefined;
  errors?: Record<string, string> | undefined;
}) {
  const text =
    typeof value === "string" ? value : value === null || value === undefined ? "" : String(value);
  const invalidClass = invalid ? "border-destructive focus-visible:ring-destructive" : undefined;
  switch (field.type) {
    case "text":
    case "url":
      return (
        <Input
          id={id}
          value={text}
          maxLength={field.type === "text" ? field.max : 2048}
          placeholder={field.type === "url" ? "https://… ou /page-du-site" : undefined}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={invalidClass}
        />
      );
    case "textarea":
      return (
        <Textarea
          id={id}
          value={text}
          maxLength={field.max}
          rows={field.rows ?? 5}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={invalidClass}
        />
      );
    case "number":
      return (
        <Input
          id={id}
          type="number"
          value={text}
          min={field.min}
          max={field.max}
          onChange={(event) =>
            onChange(event.target.value === "" ? null : Number(event.target.value))
          }
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={invalidClass}
        />
      );
    case "boolean":
      return (
        <Switch
          id={id}
          checked={value === true}
          onCheckedChange={onChange}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={invalid ? "ring-2 ring-destructive ring-offset-2" : undefined}
        />
      );
    case "date":
      return (
        <Input
          id={id}
          type="date"
          value={text}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={invalidClass}
        />
      );
    case "datetime":
      return (
        <Input
          id={id}
          type="datetime-local"
          value={text}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={invalidClass}
        />
      );
    case "select":
      return (
        <select
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(selectClass, invalid && "border-destructive")}
          value={text}
          onChange={(event) => onChange(event.target.value)}
        >
          {!field.required && <option value="">— Aucun —</option>}
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "icon":
      return (
        <select
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(selectClass, invalid && "border-destructive")}
          value={text}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">— Aucune —</option>
          {ICON_NAMES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      );
    case "image":
    case "document":
    case "video":
    case "images":
    case "strings":
    case "richtext": {
      const composite = (
        <>
          {field.type === "image" && (
            <MediaInput
              id={id}
              kind="images"
              value={text}
              onChange={onChange}
              invalid={invalid}
              describedBy={describedBy}
            />
          )}
          {field.type === "document" && (
            <MediaInput
              id={id}
              kind="documents"
              value={text}
              onChange={onChange}
              invalid={invalid}
              describedBy={describedBy}
            />
          )}
          {field.type === "video" && (
            <MediaInput
              id={id}
              kind="videos"
              value={text}
              onChange={onChange}
              invalid={invalid}
              describedBy={describedBy}
            />
          )}
          {field.type === "images" && (
            <ImagesInput
              value={Array.isArray(value) ? (value as string[]) : []}
              max={field.max ?? 12}
              onChange={onChange}
            />
          )}
          {field.type === "strings" && (
            <StringsInput
              value={Array.isArray(value) ? (value as string[]) : []}
              max={field.max ?? 15}
              onChange={onChange}
            />
          )}
          {field.type === "richtext" && (
            <RichBlocksInput
              value={Array.isArray(value) ? (value as never[]) : []}
              onChange={onChange}
            />
          )}
        </>
      );
      return invalid ? (
        <div className="rounded-xl ring-2 ring-destructive ring-offset-2">{composite}</div>
      ) : (
        composite
      );
    }
    case "reference":
      return (
        <ReferenceSelect
          id={id}
          source={field.source}
          value={text}
          onChange={onChange}
          required={field.required}
          invalid={invalid}
          describedBy={describedBy}
        />
      );
    case "list":
      return (
        <ListInput
          field={field}
          value={Array.isArray(value) ? (value as FormValues[]) : []}
          onChange={onChange}
          errors={errors}
          invalid={invalid}
        />
      );
  }
}

/**
 * Formulaire construit à partir d'une liste de champs : sections de pages (modèle envoyé par l'API) et
 * collections (lib/collections.ts). Les valeurs sont contrôlées par l'écran parent.
 */
export function FieldsForm({
  fields,
  values,
  errors,
  onChange,
  compact = false,
}: {
  fields: FormField[];
  values: FormValues;
  errors?: Record<string, string> | undefined;
  onChange: (values: FormValues) => void;
  compact?: boolean;
}) {
  const baseId = useId();
  return (
    <div className={compact ? "grid gap-4 md:grid-cols-2" : "space-y-6"}>
      {fields.map((field) => {
        const id = `${baseId}-${field.name}`;
        const error = errors?.[field.name];
        const helpId = field.help ? `${id}-help` : undefined;
        const errorId = error ? `${id}-error` : undefined;
        const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;
        const wide =
          compact &&
          ["textarea", "list", "images", "richtext", "strings", "image"].includes(field.type);
        return (
          <div key={field.name} className={wide ? "space-y-2 md:col-span-2" : "space-y-2"}>
            <Label htmlFor={id} className={cn("font-semibold", error && "text-destructive")}>
              {field.label}
              {field.required && <span className="text-brand-accent"> *</span>}
            </Label>
            <FieldInput
              field={field}
              id={id}
              value={values[field.name]}
              invalid={Boolean(error)}
              describedBy={describedBy}
              errors={errors}
              onChange={(value) => onChange({ ...values, [field.name]: value })}
            />
            {field.help && (
              <p id={helpId} className="text-xs text-muted-foreground">
                {field.help}
              </p>
            )}
            <FieldError id={errorId} message={error} />
          </div>
        );
      })}
    </div>
  );
}
