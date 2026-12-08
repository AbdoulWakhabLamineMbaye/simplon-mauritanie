import { Check } from "lucide-react";
import { Fragment } from "react";

import { cn } from "@/lib/utils";

/**
 * Indicateur d'étapes des formulaires longs (candidature, partenariat), comme sur le site du Sénégal :
 * ronds numérotés reliés par un trait, libellé dessous ; l'étape en cours est rouge, les étapes passées cochées.
 */
export function Stepper({
  steps,
  current,
  currentDone = false,
}: {
  steps: readonly string[];
  current: number;
  /** L'étape en cours est déjà remplie : petite pastille verte cochée (maquette du partenariat). */
  currentDone?: boolean;
}) {
  return (
    <ol className="mb-8 flex items-start" aria-label="Étapes du formulaire">
      {steps.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <Fragment key={label}>
            {index > 0 && (
              <li
                aria-hidden="true"
                className={cn(
                  "mt-[1.125rem] h-0.5 min-w-6 flex-1 rounded-full transition-colors",
                  index <= current ? "bg-brand-accent" : "bg-border",
                )}
              />
            )}
            <li
              aria-current={active ? "step" : undefined}
              className="flex w-24 shrink-0 flex-col items-center text-center sm:w-32"
            >
              <span
                className={cn(
                  "relative flex size-9 items-center justify-center rounded-full text-sm font-bold transition",
                  done && "bg-brand-accent text-white",
                  active && "bg-brand-accent text-white ring-4 ring-brand-accent/20",
                  !done && !active && "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check aria-hidden="true" className="size-4" strokeWidth={3} /> : index + 1}
                {active && currentDone && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-2 -top-2 flex size-4 items-center justify-center rounded-full bg-green-600 text-white ring-2 ring-background"
                  >
                    <Check className="size-2.5" strokeWidth={4} />
                  </span>
                )}
              </span>
              <span
                className={cn(
                  "mt-2 text-xs font-semibold leading-tight",
                  active ? "text-brand-accent" : "text-muted-foreground",
                )}
              >
                <span className="sr-only">
                  {done ? "Étape terminée : " : active ? "Étape en cours : " : "Étape à venir : "}
                </span>
                {label}
              </span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
