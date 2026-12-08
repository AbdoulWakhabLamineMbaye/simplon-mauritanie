import { Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type FilterOption = { value: string; label: string };

/** Description d'un filtre : recherche libre, liste de choix ou case à cocher. */
export type FilterField<T extends object = Record<string, FilterValue>> =
  | { type: "search"; key: keyof T & string; label: string; placeholder?: string | undefined }
  | {
      type: "select";
      key: keyof T & string;
      label: string;
      /** Libellé de l'option qui désactive le filtre. */
      allLabel: string;
      options: readonly FilterOption[];
    }
  | { type: "checkbox"; key: keyof T & string; label: string };

/** `undefined` = filtre inactif, donc absent de l'adresse. */
export type FilterValue = string | boolean | undefined;
export type FilterValues = Record<string, FilterValue>;

export interface FilterChangeOptions {
  /** Remplace l'entrée d'historique au lieu d'en ajouter une (utile pour la saisie). */
  replace?: boolean;
}

interface FilterBarProps<T extends object = Record<string, FilterValue>> {
  fields: readonly FilterField<T>[];
  values: Partial<T>;
  /** Reçoit uniquement les clés modifiées. */
  onChange: (patch: Partial<T>, options?: FilterChangeOptions) => void;
  /** Délai avant d'émettre la saisie de recherche. */
  debounceMs?: number;
  /** Actions de la liste (sélection groupée…) affichées à droite des filtres. */
  actions?: ReactNode;
  className?: string;
}

// Radix Select refuse une valeur vide : cette sentinelle représente « tous ».
const ALL = "__all__";

function isActive(value: FilterValue): boolean {
  return value !== undefined && value !== false && value !== "";
}

function SearchField<T extends object>({
  field,
  value,
  onChange,
  debounceMs,
}: {
  field: Extract<FilterField<T>, { type: "search" }>;
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  debounceMs: number;
}) {
  const [text, setText] = useState(value ?? "");
  const lastEmitted = useRef(value ?? "");
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Changement venu de l'adresse (bouton Précédent, réinitialisation) :
  // la saisie locale se réaligne.
  useEffect(() => {
    const external = value ?? "";
    if (external !== lastEmitted.current) {
      lastEmitted.current = external;
      setText(external);
    }
  }, [value]);

  // Saisie locale : on émet après une pause pour ne pas empiler les navigations.
  useEffect(() => {
    if (text === lastEmitted.current) return;
    const timer = window.setTimeout(() => {
      lastEmitted.current = text;
      onChangeRef.current(text === "" ? undefined : text);
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [text, debounceMs]);

  return (
    <div className="relative min-w-60 flex-1">
      <Search
        className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={field.placeholder ?? "Rechercher…"}
        className="pl-9"
        aria-label={field.label}
      />
    </div>
  );
}

function CheckboxField<T extends object>({
  field,
  value,
  onChange,
}: {
  field: Extract<FilterField<T>, { type: "checkbox" }>;
  value: boolean | undefined;
  onChange: (value: true | undefined) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id={id}
        checked={value === true}
        onCheckedChange={(checked) => onChange(checked === true ? true : undefined)}
      />
      <label htmlFor={id} className="cursor-pointer text-sm font-medium">
        {field.label}
      </label>
    </div>
  );
}

/** Barre de filtres commune à toutes les listes : recherche, listes de choix, cases à cocher. */
export function FilterBar<T extends object>({
  fields,
  values,
  onChange,
  debounceMs = 300,
  actions,
  className,
}: FilterBarProps<T>) {
  const hasActiveFilter = fields.some((field) => isActive(values[field.key] as FilterValue));

  return (
    <div className={cn("mb-4 flex flex-wrap items-center gap-3", className)}>
      <div
        role="search"
        aria-label="Filtres"
        className="flex min-w-0 flex-1 flex-wrap items-center gap-3"
      >
        {fields.map((field) => {
          const current = values[field.key] as FilterValue;

          if (field.type === "search") {
            return (
              <SearchField<T>
                key={field.key}
                field={field}
                value={typeof current === "string" ? current : undefined}
                debounceMs={debounceMs}
                onChange={(value) =>
                  onChange({ [field.key]: value } as Partial<T>, { replace: true })
                }
              />
            );
          }

          if (field.type === "select") {
            return (
              <Select
                key={field.key}
                value={typeof current === "string" && current !== "" ? current : ALL}
                onValueChange={(value) =>
                  onChange({ [field.key]: value === ALL ? undefined : value } as Partial<T>)
                }
              >
                <SelectTrigger className="h-10 w-[180px]" aria-label={field.label}>
                  <SelectValue placeholder={field.allLabel} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>{field.allLabel}</SelectItem>
                  {field.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            );
          }

          return (
            <CheckboxField<T>
              key={field.key}
              field={field}
              value={current === true ? true : undefined}
              onChange={(value) => onChange({ [field.key]: value } as Partial<T>)}
            />
          );
        })}

        {hasActiveFilter && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              onChange(
                Object.fromEntries(fields.map((field) => [field.key, undefined])) as Partial<T>,
              )
            }
          >
            <X className="size-4" /> Réinitialiser
          </Button>
        )}
      </div>
      {actions}
    </div>
  );
}
