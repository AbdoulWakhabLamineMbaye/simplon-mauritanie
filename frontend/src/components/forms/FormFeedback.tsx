import { Link } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import type { SubmissionState } from "@/components/forms/useFormSubmission";
import { cn } from "@/lib/utils";

/** Message de confirmation affiché à la place du formulaire une fois la demande enregistrée. */
export function FormSuccess({
  message,
  reference,
  onReset,
}: {
  message: string;
  reference?: string | undefined;
  onReset?: () => void;
}) {
  return (
    <div
      role="status"
      className="rounded-3xl border border-success/30 bg-success/10 p-8 text-center"
    >
      <CheckCircle2 aria-hidden="true" className="mx-auto size-12 text-success" />
      <p className="mt-4 text-lg font-bold text-foreground">{message}</p>
      {reference && (
        <p className="mt-2 text-sm text-muted-foreground">
          Référence de votre demande : {reference}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {onReset && (
          <Button variant="outline" onClick={onReset}>
            Envoyer une autre demande
          </Button>
        )}
        <Button asChild variant="ghost">
          <Link to="/">Retour à l’accueil</Link>
        </Button>
      </div>
    </div>
  );
}

/** Erreur d'envoi (validation refusée par l'API, réseau…). */
export function FormError({ state }: { state: SubmissionState }) {
  if (state.status !== "error") return null;
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-xl bg-destructive/10 p-4 text-sm font-medium text-destructive"
    >
      <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {state.message}
    </p>
  );
}

export function SubmitButton({
  state,
  label = "Envoyer",
  icon,
  className,
}: {
  state: SubmissionState;
  label?: string;
  /** Icône avant le libellé (remplacée par le sablier pendant l'envoi). */
  icon?: ReactNode;
  className?: string;
}) {
  const submitting = state.status === "submitting";
  return (
    <Button
      type="submit"
      disabled={submitting}
      className={cn(
        "h-12 rounded-xl bg-brand-accent px-8 text-base font-bold text-white hover:bg-brand-accent/90",
        className,
      )}
    >
      {submitting ? <Loader2 aria-hidden="true" className="size-5 animate-spin" /> : icon}
      {submitting ? "Envoi en cours…" : label}
    </Button>
  );
}

/** Mention RGPD commune à tous les formulaires. */
export const CONSENT_LABEL = (
  <>
    J’accepte que mes données soient utilisées pour traiter ma demande, conformément à la{" "}
    <Link
      to="/politique-de-confidentialite"
      className="font-semibold text-primary underline dark:text-foreground"
    >
      politique de confidentialité
    </Link>
    .
  </>
);
