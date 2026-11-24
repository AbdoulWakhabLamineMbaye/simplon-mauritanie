import { useState } from "react";

import { IntakeCard } from "@/components/cards";
import {
  TrainingApplicationForm,
  type ApplicationTarget,
} from "@/components/forms/TrainingApplicationForm";
import { PageHero, type HeroContent } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { EmptyState } from "@/components/shared/blocks";
import { FaqList } from "@/components/shared/FaqList";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Faq, Intake, PublicPage, Training } from "@/lib/api/types";
import { sectionOf, type Heading } from "@/lib/content";
import { formatDate } from "@/lib/format";

export interface IntakesData {
  page: PublicPage | null;
  intakes: Intake[];
  trainings: Training[];
  faqs: Faq[];
}

/**
 * Rentrées : sessions ouvertes et à venir, et formulaire de candidature (SN : « Rentrées »). Le bouton
 * « Je candidate » d'une carte présélectionne la rentrée dans le formulaire ; `?rentree=<id>` aussi.
 */
export function IntakesPage({
  data,
  preselected,
}: {
  data: IntakesData;
  preselected: string | undefined;
}) {
  const { page } = data;
  const open = data.intakes.filter((intake) => intake.phase === "open");
  const upcoming = data.intakes.filter((intake) => intake.phase === "upcoming");
  const [target, setTarget] = useState(
    preselected && open.some((intake) => intake.id === preselected) ? `intake:${preselected}` : "",
  );
  // Le formulaire est recréé quand on choisit une autre rentrée depuis une carte.
  const [formKey, setFormKey] = useState(0);

  const targets: ApplicationTarget[] = [
    ...open
      .filter((intake) => !intake.applyUrl)
      .map((intake) => ({
        value: `intake:${intake.id}`,
        label: intake.startsAt
          ? `${intake.title} (début le ${formatDate(intake.startsAt)})`
          : intake.title,
      })),
    // Sans rentrée ouverte, on peut candidater à une formation : l'équipe recontacte à la prochaine session.
    ...(open.length === 0
      ? data.trainings.map((training) => ({
          value: `training:${training.id}`,
          label: training.title,
        }))
      : []),
  ];

  const apply = (intake: Intake) => {
    setTarget(`intake:${intake.id}`);
    setFormKey((key) => key + 1);
    document.getElementById("candidater")?.scrollIntoView({ behavior: "smooth" });
  };

  const form = sectionOf<Heading & { successMessage?: string }>(page, "form");
  const faq = sectionOf(page, "faq");

  return (
    <SiteLayout>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="Rentrées" />

      <Section>
        <SectionHeading heading={sectionOf(page, "open") ?? { title: "Candidatures ouvertes" }} />
        <div className="mt-10">
          {open.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {open.map((intake) => (
                <IntakeCard key={intake.id} intake={intake} onApply={apply} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Aucune candidature ouverte en ce moment"
              text="Consultez les prochaines rentrées ou inscrivez-vous à la newsletter pour être prévenu·e."
            />
          )}
        </div>
      </Section>

      {upcoming.length > 0 && (
        <Section tone="muted">
          <SectionHeading heading={sectionOf(page, "upcoming") ?? { title: "Rentrées à venir" }} />
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((intake) => (
              <IntakeCard key={intake.id} intake={intake} />
            ))}
          </div>
        </Section>
      )}

      {targets.length > 0 && (
        <Section id="candidater">
          <div className="mx-auto max-w-4xl">
            <SectionHeading heading={form ?? { title: "Je candidate" }} />
            <div className="mt-10 rounded-3xl border border-border bg-card p-6 sm:p-10">
              <TrainingApplicationForm
                key={formKey}
                targets={targets}
                defaultTarget={target}
                successMessage={form?.successMessage || "Votre candidature est bien enregistrée."}
              />
            </div>
          </div>
        </Section>
      )}

      {faq && data.faqs.some((item) => item.scope === "intakes") && (
        <Section tone="muted">
          <SectionHeading heading={faq} />
          <div className="mt-10 max-w-3xl">
            <FaqList faqs={data.faqs} scope="intakes" />
          </div>
        </Section>
      )}
    </SiteLayout>
  );
}
