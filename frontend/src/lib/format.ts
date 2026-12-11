import type { ContractType, PartnerCategory, TrainingFormat } from "@/lib/api/types";

// Mise en forme française des dates et libellés des valeurs codées renvoyées par l'API.

const longDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(
  value: string | null | undefined,
  style: "long" | "short" = "long",
): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return (style === "long" ? longDate : shortDate).format(date);
}

export const formatNumber = (value: number) => new Intl.NumberFormat("fr-FR").format(value);

/** Nombre suivi du mot accordé : « 1 photo », « 3 photos » (pluriel régulier en « s »). */
export function plural(count: number, word: string): string {
  return `${count} ${word}${count > 1 ? "s" : ""}`;
}

export const TRAINING_FORMAT_LABELS: Record<TrainingFormat, string> = {
  onsite: "Présentiel",
  hybrid: "Hybride",
  online: "À distance",
};

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  cdi: "CDI",
  cdd: "CDD",
  internship: "Stage",
  freelance: "Prestation",
  volunteer: "Volontariat",
};

export const PARTNER_CATEGORY_LABELS: Record<PartnerCategory, string> = {
  recruiter: "Partenaires recruteurs",
  pedagogical: "Partenaires pédagogiques",
  social_impact: "Partenaires à impact social",
  funder: "Financeurs",
  institutional: "Partenaires institutionnels",
};
