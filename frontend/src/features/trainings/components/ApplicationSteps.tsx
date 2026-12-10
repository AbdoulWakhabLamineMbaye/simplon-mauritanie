import {
  CalendarDays,
  ClipboardList,
  FileText,
  GraduationCap,
  Info,
  type LucideIcon,
  MessagesSquare,
  Phone,
  Rocket,
  Target,
  Users,
} from "lucide-react";
import type { CSSProperties } from "react";

import { Section } from "@/components/shared/layout";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading, type Step } from "@/lib/content";

/**
 * Icône d'une étape, devinée d'après son titre (le back-office ne propose pas d'icône par étape) ;
 * à défaut, une icône selon sa position.
 */
const KEYWORDS: [RegExp, LucideIcon][] = [
  [/candidat|inscri|postul/i, CalendarDays],
  [/formulaire|dossier/i, FileText],
  [/info|réunion|session/i, Info],
  [/test|évaluation|quiz/i, ClipboardList],
  [/entretien.*final|final|jury|sélection/i, Target],
  [/entretien|appel|téléphon/i, Phone],
  [/échange|rencontre/i, MessagesSquare],
  [/groupe|collectif/i, Users],
  [/intégr|rentrée|format|démarr/i, GraduationCap],
];
const FALLBACK: LucideIcon[] = [CalendarDays, Info, Phone, Target, GraduationCap, Rocket];

function stepIcon(step: Step, index: number): LucideIcon {
  return (
    KEYWORDS.find(([pattern]) => pattern.test(step.title))?.[1] ??
    FALLBACK[index % FALLBACK.length]!
  );
}

/**
 * Formations › « Comment candidater » (Pages › Formations › Comment candidater) : frise des étapes, reliées
 * par une ligne sur grand écran.
 */
export function ApplicationSteps({ page }: { page: PublicPage | null }) {
  const process = sectionOf<Heading & { steps?: Step[] }>(page, "process");
  const steps = process?.steps ?? [];
  if (!process || steps.length === 0) return null;

  return (
    <Section className="pt-8 lg:pt-12">
      <SectionHeading
        heading={process}
        variant="display"
        align="center"
        className="[&_h2]:text-3xl [&_h2]:sm:text-4xl [&_h2]:lg:text-5xl"
      />

      <ol
        style={{ "--steps": steps.length } as CSSProperties}
        className="relative mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-[repeat(var(--steps),minmax(0,1fr))]"
      >
        {/* Ligne qui relie les étapes, du centre de la première au centre de la dernière. */}
        <span
          aria-hidden="true"
          className="absolute top-[4.25rem] hidden h-px bg-border md:block"
          style={{
            left: `calc(100% / ${steps.length * 2})`,
            right: `calc(100% / ${steps.length * 2})`,
          }}
        />
        {steps.map((step, index) => {
          const StepIcon = stepIcon(step, index);
          return (
            <li key={index} className="relative">
              <Reveal delay={index * 90} className="flex flex-col items-center text-center">
                <span className="rounded-full bg-brand-green-soft px-3 py-1 text-xs font-semibold text-primary dark:bg-brand-green/20 dark:text-foreground">
                  Étape {index + 1}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-3 flex size-16 items-center justify-center rounded-full bg-brand-green-soft text-brand-accent ring-8 ring-background dark:bg-brand-green/20"
                >
                  <StepIcon className="size-7" strokeWidth={1.75} />
                </span>
                <h3 className="mt-4 font-semibold text-brand-blue dark:text-foreground">
                  {step.title}
                </h3>
                {filled(step.text) && (
                  <p className="mt-2 max-w-[14rem] text-sm leading-6 text-muted-foreground">
                    {step.text}
                  </p>
                )}
              </Reveal>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
