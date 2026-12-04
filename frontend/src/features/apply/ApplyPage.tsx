import { Link } from "@tanstack/react-router";

import { ApplyAside } from "@/components/candidater/ApplyAside";
import { TrainingApplicationForm } from "@/components/forms/TrainingApplicationForm";
import { FocusLayout } from "@/components/layout/FocusLayout";
import type { Intake, PublicPage, Training } from "@/lib/api/types";
import { applicationTargets, preselectedTarget } from "@/lib/applications";
import { filled, sectionOf, type Heading } from "@/lib/content";

export interface ApplyData {
  /** Page « Rentrées » : son bloc « Formulaire de candidature » fournit titre, texte et message de succès. */
  page: PublicPage | null;
  intakes: Intake[];
  trainings: Training[];
}

/**
 * Page Candidater (bouton « Candidater » de l'en-tête, « Je candidate » des fiches formation) : formulaire de
 * candidature en pleine page. `?rentree=<id>` ou `?formation=<slug>` présélectionne le choix.
 */
export function ApplyPage({
  data,
  rentree,
  formation,
}: {
  data: ApplyData;
  rentree?: string | undefined;
  formation?: string | undefined;
}) {
  const form = sectionOf<Heading & { successMessage?: string }>(data.page, "form");
  const targets = applicationTargets(data.intakes, data.trainings);
  const defaultTarget = preselectedTarget(targets, data.intakes, data.trainings, {
    rentree,
    formation,
  });

  return (
    <FocusLayout aside={<ApplyAside />}>
      <div className="mx-auto max-w-3xl">
        <h2 className="text-3xl font-extrabold tracking-tight text-primary dark:text-foreground sm:text-4xl">
          {filled(form?.title) ? form.title : "Je candidate"}
        </h2>
        <p className="mt-3 text-muted-foreground">
          {filled(form?.description)
            ? form.description
            : "Tous les champs marqués d'un astérisque sont obligatoires."}
        </p>

        <div className="mt-10">
          {targets.length > 0 ? (
            <TrainingApplicationForm
              targets={targets}
              defaultTarget={defaultTarget}
              successMessage={form?.successMessage || "Votre candidature est bien enregistrée."}
              showStepIntro
            />
          ) : (
            <div className="rounded-2xl bg-ice p-8 text-center ring-1 ring-border/70 dark:bg-muted">
              <p className="font-heading text-xl font-bold text-primary dark:text-foreground">
                Aucune candidature ouverte pour le moment
              </p>
              <p className="mt-2 text-muted-foreground">
                Consultez les prochaines rentrées pour être prêt·e le jour de l'ouverture.
              </p>
              <Link
                to="/rentrees"
                className="mt-6 inline-flex rounded-full bg-brand-accent px-6 py-3 font-bold text-white transition hover:bg-brand-accent-strong"
              >
                Voir les rentrées
              </Link>
            </div>
          )}
        </div>
      </div>
    </FocusLayout>
  );
}
