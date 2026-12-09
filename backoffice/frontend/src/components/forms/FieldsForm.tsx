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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { categoriesApi, contentApi } from "@/lib/api/endpoints";
import { emptyValue, type FormField, type FormValues } from "@/lib/fields";
import { ICON_NAMES } from "@/lib/icons";
import { queryKeys } from "@/lib/query-keys";

const selectClass =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Liste déroulante alimentée par l'API (catégories de formations, formations). */
function ReferenceSelect({
  id,
  source,
  value,
  onChange,
}: {
  id: string;
  source: "trainingCategories" | "trainings";
  value: string;
  onChange: (value: string) => void;
}) {
  const { data = [] } = useQuery({
    queryKey: queryKeys.references.list(source),
    queryFn: async () =>
      source === "trainingCategories"
        ? (await categoriesApi.list()).map((category) => ({
            value: category.id,
            label: category.name,
          }))
        : (await contentApi.list("trainings", "trainings")).map((training) => ({
            value: training.id,
            label: String(training["title"]),
          })),
  });
  return (
    <select
      id={id}
      className={selectClass}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">— Aucune —</option>
      {data.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

/** Liste d'éléments structurés (chiffres, étapes, cartes…) : chaque élément reprend les sous-champs du modèle. */
function ListInput({
  field,
  value,
  onChange,
}: {
  field: Extract<FormField, { type: "list" }>;
  value: FormValues[];
  onChange: (value: FormValues[]) => void;
}) {
  return (
    <div className="space-y-3">
      {value.map((item, index) => (
        <fieldset key={index} className="rounded-xl border border-border bg-background p-4">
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
}: {
  field: FormField;
  value: unknown;
  onChange: (value: unknown) => void;
  id: string;
}) {
  const text =
    typeof value === "string" ? value : value === null || value === undefined ? "" : String(value);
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
        />
      );
    case "boolean":
      return <Switch id={id} checked={value === true} onCheckedChange={onChange} />;
    case "date":
      return (
        <Input
          id={id}
          type="date"
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "datetime":
      return (
        <Input
          id={id}
          type="datetime-local"
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "select":
      return (
        <select
          id={id}
          className={selectClass}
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
          className={selectClass}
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
      return <MediaInput id={id} kind="images" value={text} onChange={onChange} />;
    case "document":
      return <MediaInput id={id} kind="documents" value={text} onChange={onChange} />;
    case "video":
      return <MediaInput id={id} kind="videos" value={text} onChange={onChange} />;
    case "images":
      return (
        <ImagesInput
          value={Array.isArray(value) ? (value as string[]) : []}
          max={field.max ?? 12}
          onChange={onChange}
        />
      );
    case "strings":
      return (
        <StringsInput
          value={Array.isArray(value) ? (value as string[]) : []}
          max={field.max ?? 15}
          onChange={onChange}
        />
      );
    case "richtext":
      return (
        <RichBlocksInput
          value={Array.isArray(value) ? (value as never[]) : []}
          onChange={onChange}
        />
      );
    case "reference":
      return <ReferenceSelect id={id} source={field.source} value={text} onChange={onChange} />;
    case "list":
      return (
        <ListInput
          field={field}
          value={Array.isArray(value) ? (value as FormValues[]) : []}
          onChange={onChange}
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
  onChange,
  compact = false,
}: {
  fields: FormField[];
  values: FormValues;
  onChange: (values: FormValues) => void;
  compact?: boolean;
}) {
  const baseId = useId();
  return (
    <div className={compact ? "grid gap-4 md:grid-cols-2" : "space-y-6"}>
      {fields.map((field) => {
        const id = `${baseId}-${field.name}`;
        const wide =
          compact &&
          ["textarea", "list", "images", "richtext", "strings", "image"].includes(field.type);
        return (
          <div key={field.name} className={wide ? "space-y-2 md:col-span-2" : "space-y-2"}>
            <Label htmlFor={id} className="font-semibold">
              {field.label}
              {field.required && <span className="text-brand-accent"> *</span>}
            </Label>
            <FieldInput
              field={field}
              id={id}
              value={values[field.name]}
              onChange={(value) => onChange({ ...values, [field.name]: value })}
            />
            {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
          </div>
        );
      })}
    </div>
  );
}
