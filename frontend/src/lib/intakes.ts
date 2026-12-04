// Classement des rentrées sur le site : à venir (pas encore commencées) ou en cours (date de début passée).

import type { Intake } from "@/lib/api/types";

/** Vrai si la session a commencé : sa date de début est passée (comparaison au jour près). */
export function hasStarted(intake: Pick<Intake, "startsAt">, now: Date = new Date()): boolean {
  if (!intake.startsAt) return false;
  const start = new Date(intake.startsAt);
  start.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return start <= today;
}

/**
 * Rentrées pas encore commencées (candidatures ouvertes d'abord, puis à venir) et sessions en cours (les plus
 * récentes d'abord).
 */
export function splitIntakes(intakes: Intake[], now: Date = new Date()) {
  const upcoming = intakes
    .filter((intake) => !hasStarted(intake, now))
    .sort((a, b) => Number(b.phase === "open") - Number(a.phase === "open"));
  const ongoing = intakes
    .filter((intake) => hasStarted(intake, now))
    .sort((a, b) => (b.startsAt ?? "").localeCompare(a.startsAt ?? ""));
  return { upcoming, ongoing };
}
