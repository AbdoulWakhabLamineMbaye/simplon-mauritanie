import type { ContentItem } from "../shared/Publication.js";

/**
 * Rentrée : une session de formation qui recrute. Sa phase se déduit de ses dates, sans intervention manuelle :
 * « à venir » avant l'ouverture des candidatures, « ouverte » pendant, « fermée » après.
 */
export interface IntakeFields {
  title: string;
  /** Formation concernée ; `null` pour une rentrée sans fiche formation. */
  trainingId: string | null;
  description: string;
  imageUrl: string | null;
  campus: string;
  duration: string;
  applicationOpensAt: Date | null;
  applicationClosesAt: Date | null;
  startsAt: Date | null;
  /** Nombre de places, ou `null` s'il n'est pas communiqué. */
  seats: number | null;
  /** Candidature sur un site externe. Vide : le formulaire de candidature du site est utilisé. */
  applyUrl: string | null;
  displayOrder: number;
}

export type Intake = ContentItem<IntakeFields>;

export const INTAKE_PHASES = ["upcoming", "open", "closed"] as const;

export type IntakePhase = (typeof INTAKE_PHASES)[number];

export function intakePhase(intake: Pick<IntakeFields, "applicationOpensAt" | "applicationClosesAt">, now: Date): IntakePhase {
  if (intake.applicationOpensAt && now < intake.applicationOpensAt) return "upcoming";
  if (intake.applicationClosesAt && now > intake.applicationClosesAt) return "closed";
  return "open";
}
