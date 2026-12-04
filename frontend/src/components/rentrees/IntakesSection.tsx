import type { ReactNode } from "react";

import { Section } from "@/components/shared/layout";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Intake, Training } from "@/lib/api/types";
import type { Heading } from "@/lib/content";

import { IntakeSessionCard } from "./IntakeSessionCard";

/**
 * Bloc de la page Rentrées : en-tête centré (back-office) puis grille de cartes. Sans rentrée, `empty`
 * s'affiche à la place (ou rien).
 */
export function IntakesSection({
  heading,
  intakes,
  trainings,
  empty,
  id,
}: {
  heading: Heading;
  intakes: Intake[];
  trainings: Training[];
  empty?: ReactNode;
  id: string;
}) {
  if (intakes.length === 0 && !empty) return null;
  const slugOf = (trainingId: string | null) =>
    trainings.find((training) => training.id === trainingId)?.slug;

  return (
    <Section id={id}>
      <SectionHeading heading={heading} variant="display" align="center" />
      <div className="mt-12">
        {intakes.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {intakes.map((intake, index) => (
              <Reveal key={intake.id} delay={(index % 3) * 80}>
                <IntakeSessionCard intake={intake} trainingSlug={slugOf(intake.trainingId)} />
              </Reveal>
            ))}
          </div>
        ) : (
          empty
        )}
      </div>
    </Section>
  );
}
