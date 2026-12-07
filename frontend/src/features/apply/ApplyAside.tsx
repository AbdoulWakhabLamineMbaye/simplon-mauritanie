import { GraduationCap, type LucideIcon, MessageSquareText, UserRound } from "lucide-react";

import { FocusAside, type FocusAsideContent } from "@/components/layout/FocusAside";

export type ApplyAsideContent = FocusAsideContent;

/** Repli si la section n'est pas publiée dans le back-office. */
const FALLBACK = {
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

const STEP_ICONS: LucideIcon[] = [GraduationCap, UserRound, MessageSquareText];

/** Panneau rouge de la page Candidater (back-office : Rentrées › Page Candidater — panneau). */
export function ApplyAside({ content }: { content?: ApplyAsideContent | undefined }) {
  return <FocusAside content={content} fallback={FALLBACK} icons={STEP_ICONS} />;
}
