import { FileText, type LucideIcon, MailCheck, UserRound } from "lucide-react";

import { SpontaneousApplicationForm } from "@/components/forms/SpontaneousApplicationForm";
import { FocusAside, type FocusAsideContent } from "@/components/layout/FocusAside";
import { FocusLayout } from "@/components/layout/FocusLayout";
import type { PublicPage } from "@/lib/api/types";
import { filled, sectionOf } from "@/lib/content";

type SpontaneousContent = FocusAsideContent & { successMessage?: string | undefined };

/** Repli si la section n'est pas publiée dans le back-office. */
const FALLBACK = {
  eyebrow: "La Fabrique Simplon Mauritanie",
  title: "Candidature spontanée",
  description: "Rejoignez l’équipe de Simplon Mauritanie en nous envoyant votre candidature.",
  steps: [
    { title: "Vos informations", text: "Nom complet, e-mail, téléphone et adresse." },
    { title: "Votre CV", text: "Au format PDF, 2 Mo maximum." },
    {
      title: "Notre réponse",
      text: "Nous étudions votre profil et revenons vers vous sous 15 jours.",
    },
  ],
};

const FALLBACK_SUCCESS =
  "Votre candidature spontanée est bien enregistrée. Merci de votre intérêt !";

const STEP_ICONS: LucideIcon[] = [UserRound, FileText, MailCheck];

/**
 * Candidature spontanée, d'après la maquette : gabarit plein écran (comme Candidater), panneau rouge
 * (back-office : La Fabrique › Page Candidature spontanée — panneau) et formulaire avec CV.
 */
export function SpontaneousApplicationPage({ page }: { page: PublicPage | null }) {
  const content = sectionOf<SpontaneousContent>(page, "spontaneous");
  return (
    <FocusLayout aside={<FocusAside content={content} fallback={FALLBACK} icons={STEP_ICONS} />}>
      <div className="mx-auto max-w-3xl">
        <SpontaneousApplicationForm
          successMessage={
            filled(content?.successMessage) ? content.successMessage : FALLBACK_SUCCESS
          }
        />
      </div>
    </FocusLayout>
  );
}
