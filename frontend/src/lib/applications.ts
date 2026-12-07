// Choix « Rentrée ou formation visée » du formulaire de candidature (pages Rentrées et Candidater).

import type { Intake, Training } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

/** Rentrée ou formation que l'on peut viser : `intake:<id>` ou `training:<id>`. */
export interface ApplicationTarget {
  value: string;
  label: string;
}

/**
 * Rentrées ouvertes qui se candidatent sur le site (pas de lien externe). Sans rentrée ouverte, on peut
 * candidater à une formation : l'équipe recontacte à la prochaine session.
 */
export function applicationTargets(intakes: Intake[], trainings: Training[]): ApplicationTarget[] {
  const open = intakes.filter((intake) => intake.phase === "open");
  if (open.length === 0) {
    return trainings.map((training) => ({
      value: `training:${training.id}`,
      label: training.title,
    }));
  }
  return open
    .filter((intake) => !intake.applyUrl)
    .map((intake) => ({
      value: `intake:${intake.id}`,
      label: intake.startsAt
        ? `${intake.title} (début le ${formatDate(intake.startsAt)})`
        : intake.title,
    }));
}

/**
 * Choix présélectionné d'après l'adresse : `?rentree=<id>` (rentrée ouverte), sinon `?formation=<slug>`
 * (une rentrée ouverte de cette formation, ou la formation elle-même).
 */
export function preselectedTarget(
  targets: ApplicationTarget[],
  intakes: Intake[],
  trainings: Training[],
  { rentree, formation }: { rentree?: string | undefined; formation?: string | undefined },
): string {
  const has = (value: string) => targets.some((target) => target.value === value);
  if (rentree && has(`intake:${rentree}`)) return `intake:${rentree}`;
  const training = trainings.find((item) => item.slug === formation);
  if (!training) return "";
  const intake = intakes.find(
    (item) => item.trainingId === training.id && has(`intake:${item.id}`),
  );
  if (intake) return `intake:${intake.id}`;
  return has(`training:${training.id}`) ? `training:${training.id}` : "";
}
