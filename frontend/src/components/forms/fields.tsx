import { CloudUpload, FileText, Loader2, type LucideIcon, Upload, X } from "lucide-react";
import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { forwardRef } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api/client";
import { MAX_ATTACHMENT_BYTES, uploadAttachment, type UploadedAttachment } from "@/lib/api/public";
import { cn } from "@/lib/utils";

// Champs de formulaire du site, compatibles avec react-hook-form (`{...register("champ")}`).
// Chaque champ relie son libellé, son aide et son erreur pour les lecteurs d'écran.

interface FieldShellProps {
  id: string;
  label: string;
  required?: boolean | undefined;
  hint?: string | undefined;
  error?: string | undefined;
  className?: string | undefined;
  children: ReactNode;
}

function FieldShell({ id, label, required, hint, error, className, children }: FieldShellProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}
        {required && <span className="text-brand-accent"> *</span>}
      </Label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

type Common = {
  label: string;
  /** Icône affichée dans le champ, à gauche (maquettes Candidature spontanée…). */
  icon?: LucideIcon | undefined;
  hint?: string | undefined;
  error?: string | undefined;
  containerClassName?: string;
};

const describedBy = (id: string, hint?: string, error?: string) =>
  [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;

export const TextField = forwardRef<
  HTMLInputElement,
  Common & InputHTMLAttributes<HTMLInputElement>
>(function TextField(
  { label, hint, error, containerClassName, required, icon: FieldIcon, id: givenId, ...props },
  ref,
) {
  const generated = useId();
  const id = givenId ?? generated;
  const input = (
    <Input
      ref={ref}
      id={id}
      required={required}
      aria-invalid={Boolean(error)}
      aria-describedby={describedBy(id, hint, error)}
      className={cn("h-12 rounded-xl", FieldIcon && "pl-11")}
      {...props}
    />
  );
  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      hint={hint}
      error={error}
      className={containerClassName}
    >
      {FieldIcon ? (
        <div className="relative">
          <FieldIcon
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-brand-accent"
          />
          {input}
        </div>
      ) : (
        input
      )}
    </FieldShell>
  );
});

export const TextAreaField = forwardRef<
  HTMLTextAreaElement,
  Common & TextareaHTMLAttributes<HTMLTextAreaElement>
>(function TextAreaField(
  { label, hint, error, containerClassName, required, id: givenId, ...props },
  ref,
) {
  const generated = useId();
  const id = givenId ?? generated;
  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      hint={hint}
      error={error}
      className={containerClassName}
    >
      <Textarea
        ref={ref}
        id={id}
        required={required}
        rows={5}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, hint, error)}
        className="rounded-xl"
        {...props}
      />
    </FieldShell>
  );
});

export const SelectField = forwardRef<
  HTMLSelectElement,
  Common &
    SelectHTMLAttributes<HTMLSelectElement> & {
      options: readonly { value: string; label: string }[];
      placeholder?: string;
    }
>(function SelectField(
  {
    label,
    hint,
    error,
    containerClassName,
    required,
    options,
    placeholder = "Choisir…",
    id: givenId,
    ...props
  },
  ref,
) {
  const generated = useId();
  const id = givenId ?? generated;
  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      hint={hint}
      error={error}
      className={containerClassName}
    >
      <select
        ref={ref}
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, hint, error)}
        className="h-12 w-full rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
});

/** Case à cocher (consentement, abonnement…). */
export const CheckboxField = forwardRef<
  HTMLInputElement,
  { label: ReactNode; error?: string | undefined } & InputHTMLAttributes<HTMLInputElement>
>(function CheckboxField({ label, error, id: givenId, ...props }, ref) {
  const generated = useId();
  const id = givenId ?? generated;
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="flex items-start gap-3 text-sm leading-6 text-muted-foreground"
      >
        <input
          ref={ref}
          id={id}
          type="checkbox"
          aria-invalid={Boolean(error)}
          className="mt-1 size-4 shrink-0 accent-[var(--color-brand-accent)]"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
});

/**
 * Piège à robots : un champ invisible pour un humain (et ignoré des lecteurs d'écran). Un robot qui le
 * remplit est ignoré par l'API sans le savoir.
 */
export const HoneypotField = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function HoneypotField(props, ref) {
    return (
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Site web
          <input ref={ref} type="text" tabIndex={-1} autoComplete="off" {...props} />
        </label>
      </div>
    );
  },
);

/**
 * Envoi d'un PDF (CV, lettre de motivation). Le fichier part dès qu'il est choisi ; le formulaire ne transmet
 * ensuite que son identifiant. On peut aussi glisser-déposer le fichier.
 *  - `compact` (par défaut) : bouton « Choisir un fichier PDF » ;
 *  - `dropzone` : grande zone avec un nuage, comme sur la maquette de la candidature spontanée.
 */
export function AttachmentField({
  label,
  required,
  error,
  value,
  onChange,
  variant = "compact",
}: {
  label: string;
  variant?: "compact" | "dropzone";
  required?: boolean;
  error?: string | undefined;
  value: UploadedAttachment | null;
  onChange: (attachment: UploadedAttachment | null) => void;
}) {
  const id = useId();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const dropzone = variant === "dropzone";

  async function pick(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    if (file.type !== "application/pdf" || file.size > MAX_ATTACHMENT_BYTES) {
      setUploadError("Le fichier doit être un PDF de 2 Mo maximum.");
      return;
    }
    setUploading(true);
    try {
      onChange(await uploadAttachment(file));
    } catch (cause) {
      setUploadError(errorMessage(cause));
    } finally {
      setUploading(false);
    }
  }

  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      hint={dropzone ? undefined : "PDF, 2 Mo maximum."}
      error={uploadError ?? error}
    >
      {value ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted px-4 py-3">
          <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
            <FileText aria-hidden="true" className="size-5 shrink-0 text-brand-accent" />
            <span className="truncate">{value.fileName}</span>
          </span>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Retirer le fichier"
            className="rounded-lg p-1 hover:bg-background"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!uploading) void pick(event.dataTransfer.files[0]);
          }}
          className={cn(
            "flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-sm font-semibold text-muted-foreground transition hover:border-brand-accent hover:text-foreground",
            dropzone
              ? "flex-col bg-muted/40 px-6 py-10 text-center font-medium text-foreground"
              : "px-4 py-6",
            dragging && "border-brand-accent bg-brand-accent-soft text-foreground",
          )}
        >
          {uploading ? (
            <Loader2 aria-hidden="true" className="size-5 animate-spin" />
          ) : dropzone ? (
            <CloudUpload aria-hidden="true" className="size-8 text-brand-accent" />
          ) : (
            <Upload aria-hidden="true" className="size-5" />
          )}
          {uploading
            ? "Envoi du fichier…"
            : dropzone
              ? "Cliquez pour sélectionner votre fichier ou glissez-déposez-le ici"
              : "Choisir un fichier PDF"}
          {dropzone && !uploading && (
            <span className="text-xs text-muted-foreground">PDF • 2 Mo maximum</span>
          )}
          <input
            id={id}
            type="file"
            accept="application/pdf"
            className="sr-only"
            disabled={uploading}
            onChange={(event) => void pick(event.target.files?.[0])}
          />
        </label>
      )}
    </FieldShell>
  );
}
