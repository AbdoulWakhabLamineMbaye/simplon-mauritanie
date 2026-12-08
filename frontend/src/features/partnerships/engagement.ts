import type { PartnershipValues } from "@/components/forms/schemas";

export type Engagement = PartnershipValues["engagementType"];

const ENGAGEMENTS: readonly Engagement[] = [
  "recruitment",
  "pedagogical",
  "funding",
  "fabrique",
  "other",
];

/** Engagement lu dans l'adresse (`?engagement=`) ; `undefined` s'il est absent ou inconnu. */
export function parseEngagement(value: unknown): Engagement | undefined {
  return ENGAGEMENTS.find((engagement) => engagement === value);
}
