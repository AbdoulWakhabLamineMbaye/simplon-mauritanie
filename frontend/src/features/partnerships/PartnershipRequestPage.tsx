import { ClipboardList, Handshake, IdCard, type LucideIcon } from "lucide-react";

import { PartnershipForm } from "@/components/forms/PartnershipForm";
import { FocusAside, type FocusAsideContent } from "@/components/layout/FocusAside";
import { FocusLayout } from "@/components/layout/FocusLayout";
import type { PublicPage } from "@/lib/api/types";
import { filled, sectionOf } from "@/lib/content";

import type { Engagement } from "./engagement";

type RequestContent = FocusAsideContent & { successMessage?: string | undefined };

/** Repli si la section n'est pas publiée dans le back-office. */
const FALLBACK = {
  eyebrow: "Partenariats",
  title: "Devenez partenaire de Simplon Mauritanie",
  description: "Rejoignez notre réseau et participez à la transformation numérique inclusive.",
  steps: [
    {
      title: "Votre engagement",
      text: "Recruter un talent, devenir partenaire pédagogique, financer des programmes ou créer une fabrique.",
    },
    { title: "Vos coordonnées", text: "Votre structure et la personne à contacter." },
    {
      title: "Votre projet",
      text: "Quelques précisions sur vos besoins. Nous vous recontactons sous 48 h.",
    },
  ],
};

const FALLBACK_SUCCESS =
  "Votre demande est bien enregistrée. Notre équipe partenariats vous contactera rapidement.";

const STEP_ICONS: LucideIcon[] = [Handshake, IdCard, ClipboardList];

/**
 * Demande de partenariat (« Nous rejoindre », « Faire une demande ») : gabarit plein écran comme Candidater,
 * panneau rouge (Pages › Partenariats › Page Demande de partenariat) et formulaire en trois étapes,
 * l'engagement présélectionné selon le lien suivi.
 */
export function PartnershipRequestPage({
  page,
  engagement,
}: {
  page: PublicPage | null;
  engagement?: Engagement | undefined;
}) {
  const content = sectionOf<RequestContent>(page, "form");
  return (
    <FocusLayout aside={<FocusAside content={content} fallback={FALLBACK} icons={STEP_ICONS} />}>
      <div className="mx-auto max-w-3xl">
        <PartnershipForm
          initialEngagement={engagement}
          successMessage={
            filled(content?.successMessage) ? content.successMessage : FALLBACK_SUCCESS
          }
        />
      </div>
    </FocusLayout>
  );
}
