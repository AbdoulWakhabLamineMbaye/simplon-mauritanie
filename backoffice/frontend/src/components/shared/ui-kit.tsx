import { AlertTriangle, Inbox, Loader2 } from "lucide-react";
import { useState, type ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { PUBLICATION_STATUS_LABELS } from "@/lib/api/types";
import { cn } from "@/lib/utils";

// Briques communes des écrans du back-office.

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground">{title}</h1>
        {description && <p className="mt-2 max-w-3xl text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  actions,
  children,
  className,
}: {
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card", className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
          {title && <h2 className="text-lg font-bold text-foreground">{title}</h2>}
          {actions}
        </div>
      )}
      <div className="p-6">{children}</div>
    </section>
  );
}

// Fond : la couleur du statut à 15 %. Texte : sa variante `badge-*` (styles.css), qui atteint 4,5:1 sur ce fond.
const TONES = {
  positive: "bg-success/15 text-badge-positive",
  pending: "bg-chart-4/15 text-badge-pending",
  accent: "bg-brand-accent/15 text-badge-accent",
  neutral: "bg-muted text-badge-neutral",
} as const;

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: keyof typeof TONES;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

export function PublicationBadge({ status }: { status: string | null }) {
  if (status === "published")
    return <Badge tone="positive">{PUBLICATION_STATUS_LABELS.published}</Badge>;
  if (status === "draft") return <Badge tone="pending">{PUBLICATION_STATUS_LABELS.draft}</Badge>;
  return <Badge>Jamais saisi</Badge>;
}

/** Message d'erreur d'un champ, renvoyé par l'API et associé au champ par `aria-describedby`. */
export function FieldError({
  id,
  message,
}: {
  id?: string | undefined;
  message?: string | undefined;
}) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

export function Loading({ label = "Chargement…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 py-16 text-muted-foreground"
    >
      <Loader2 aria-hidden="true" className="size-5 animate-spin" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center"
    >
      <AlertTriangle aria-hidden="true" className="size-8 text-destructive" />
      <p className="font-medium text-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border p-10 text-center">
      <Inbox aria-hidden="true" className="size-8 text-muted-foreground" />
      <p className="font-bold text-foreground">{title}</p>
      {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  );
}

/** Bouton qui demande confirmation avant une action irréversible (suppression…). */
export function ConfirmButton({
  title,
  description,
  confirmLabel = "Supprimer",
  onConfirm,
  children,
  variant = "destructive",
  size = "sm",
}: {
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => Promise<unknown> | void;
  children: ReactNode;
  variant?: "destructive" | "outline" | "ghost";
  size?: "sm" | "default" | "icon";
}) {
  const [busy, setBusy] = useState(false);
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant={variant} size={size}>
          {children}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
              } finally {
                setBusy(false);
              }
            }}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Tuile de chiffre clé du tableau de bord. */
export function StatTile({
  label,
  value,
  detail,
  Icon,
}: {
  label: string;
  value: number | string;
  detail?: string;
  Icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-green/15 text-brand-green">
            <Icon className="size-5" />
          </span>
        )}
      </div>
      <p className="mt-4 text-4xl font-extrabold text-foreground tabular-nums">{value}</p>
      {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
    </div>
  );
}
