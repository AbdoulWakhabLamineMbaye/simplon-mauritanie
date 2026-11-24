import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

/** Indicateur d'étapes des formulaires longs (candidature, partenariat), comme sur le site du Sénégal. */
export function Stepper({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <ol className="mb-8 grid gap-3 sm:grid-cols-3" aria-label="Étapes du formulaire">
      {steps.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-2xl border p-3 text-sm font-semibold transition",
              active
                ? "border-brand-accent bg-brand-accent-soft text-primary dark:bg-brand-accent/15 dark:text-foreground"
                : "border-border text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                done ? "bg-success text-white" : active ? "bg-brand-accent text-white" : "bg-muted",
              )}
            >
              {done ? <Check aria-hidden="true" className="size-4" /> : index + 1}
            </span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}
