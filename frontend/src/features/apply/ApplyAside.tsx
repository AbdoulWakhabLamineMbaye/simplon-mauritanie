import { Link } from "@tanstack/react-router";
import { GraduationCap, type LucideIcon, Mail, MessageSquareText, UserRound } from "lucide-react";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { filled, type Heading, type Step } from "@/lib/content";
import { useSiteSettings } from "@/lib/site-settings";

export type ApplyAsideContent = Heading & { steps?: Step[] };

/** Repli si la section n'est pas publiée dans le back-office. */
const FALLBACK: Required<Pick<ApplyAsideContent, "eyebrow" | "title" | "description">> & {
  steps: Step[];
} = {
  eyebrow: "Candidature",
  title: "Rejoignez une formation Simplon Mauritanie",
  description:
    "Des formations gratuites et certifiantes aux métiers du numérique, ouvertes à toutes et tous.",
  steps: [
    {
      title: "Votre formation",
      text: "Choisissez une rentrée ouverte, ou la formation qui vous intéresse.",
    },
    { title: "Votre profil", text: "Vos coordonnées, votre parcours et votre disponibilité." },
    {
      title: "Votre motivation",
      text: "Votre projet en quelques lignes. Nous vous répondons par e-mail.",
    },
  ],
};

/** Icône de chaque étape, selon sa position (libellé d'interface, pas un contenu). */
const STEP_ICONS: LucideIcon[] = [GraduationCap, UserRound, MessageSquareText];

/**
 * Panneau rouge de la page Candidater : logo, accroche et étapes (back-office : Rentrées › Page Candidater —
 * panneau), puis l'e-mail de contact (réglages du site).
 */
export function ApplyAside({ content }: { content?: ApplyAsideContent | undefined }) {
  const { footer } = useSiteSettings();
  const eyebrow = filled(content?.eyebrow) ? content.eyebrow : FALLBACK.eyebrow;
  const title = filled(content?.title) ? content.title : FALLBACK.title;
  const description = content ? content.description : FALLBACK.description;
  const steps = content?.steps?.length ? content.steps : FALLBACK.steps;
  return (
    <>
      <Link
        to="/"
        aria-label="Accueil"
        className="w-fit rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <BrandLogo inverse className="h-10" />
      </Link>

      <div className="my-auto py-12">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <span aria-hidden="true" className="size-2 rounded-full bg-white" />
          {eyebrow}
        </p>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
          {title}
        </h1>
        {filled(description) && (
          <p className="mt-5 max-w-md text-base leading-7 text-white/90">{description}</p>
        )}

        <ol className="mt-10 space-y-6">
          {steps.map((step, index) => {
            const StepIcon = STEP_ICONS[index % STEP_ICONS.length]!;
            return (
              <li key={`${index}-${step.title}`} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-accent shadow-md"
                >
                  <StepIcon className="size-5" />
                </span>
                <div>
                  <p className="font-bold">{step.title}</p>
                  {filled(step.text) && (
                    <p className="mt-0.5 text-sm leading-6 text-white/85">{step.text}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {filled(footer.email) && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-white/90">
          <Mail aria-hidden="true" className="size-4" />
          Une question ?{" "}
          <a
            href={`mailto:${footer.email}`}
            className="font-semibold text-white underline underline-offset-4 hover:no-underline"
          >
            {footer.email}
          </a>
        </p>
      )}
    </>
  );
}
