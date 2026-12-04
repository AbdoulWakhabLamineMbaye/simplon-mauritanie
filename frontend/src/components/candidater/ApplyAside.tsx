import { Link } from "@tanstack/react-router";
import { GraduationCap, type LucideIcon, Mail, MessageSquareText, UserRound } from "lucide-react";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { filled } from "@/lib/content";
import { useSiteSettings } from "@/lib/site-settings";

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: GraduationCap,
    title: "Votre formation",
    text: "Choisissez une rentrée ouverte, ou la formation qui vous intéresse.",
  },
  {
    icon: UserRound,
    title: "Votre profil",
    text: "Vos coordonnées, votre parcours et votre disponibilité.",
  },
  {
    icon: MessageSquareText,
    title: "Votre motivation",
    text: "Votre projet en quelques lignes. Nous vous répondons par e-mail.",
  },
];

/** Panneau rouge de la page Candidater : logo, accroche, étapes et contact. */
export function ApplyAside() {
  const { footer } = useSiteSettings();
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
          Candidature
        </p>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
          Rejoignez une formation Simplon Mauritanie
        </h1>
        <p className="mt-5 max-w-md text-base leading-7 text-white/90">
          Des formations gratuites et certifiantes aux métiers du numérique, ouvertes à toutes et
          tous.
        </p>

        <ol className="mt-10 space-y-6">
          {STEPS.map(({ icon: StepIcon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-accent shadow-md"
              >
                <StepIcon className="size-5" />
              </span>
              <div>
                <p className="font-bold">{title}</p>
                <p className="mt-0.5 text-sm leading-6 text-white/85">{text}</p>
              </div>
            </li>
          ))}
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
