import type { ContentItem } from "@/lib/api/types";

/** Nombre de jours avant la clôture à partir duquel une échéance est mise en avant. */
export const DEADLINE_ALERT_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export type DeadlineKind = "intake" | "offer";

export interface DeadlineAlert {
  collection: "rentrees" | "offres";
  kind: DeadlineKind;
  kindLabel: "Rentrée" | "Offre";
  id: string;
  title: string;
  /** Valeur brute du champ de clôture (datetime pour une rentrée, minuit UTC pour une offre). */
  closesAtValue: string;
  closesAt: Date;
  /** Nombre de jours calendaires restants avant la clôture (0 = aujourd'hui). */
  daysLeft: number;
}

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Une offre reste ouverte jusqu'à la fin du jour de sa date limite (UTC), comme `isJobOfferOpen`
 * côté API. L'API renvoie ce jour à minuit UTC (« 2026-12-20T00:00:00.000Z »).
 */
function parseDeadline(value: unknown): Date | null {
  const date = parseDate(value);
  date?.setUTCHours(23, 59, 59, 999);
  return date;
}

function utcDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / DAY_MS,
  );
}

function itemTitle(item: ContentItem): string {
  const title = item["title"];
  return typeof title === "string" && title.trim() ? title.trim() : "Sans titre";
}

/**
 * Échéances à mettre en avant : rentrées actuellement ouvertes et offres encore
 * ouvertes dont la clôture tombe aujourd'hui ou dans les 7 jours.
 */
export function deadlineAlerts(
  allIntakes: readonly ContentItem[],
  allOffers: readonly ContentItem[],
  now: Date,
): DeadlineAlert[] {
  // Seuls les contenus publiés reçoivent des candidatures (SubmissionPolicies côté API).
  const intakes = allIntakes.filter((item) => item.status === "published");
  const offers = allOffers.filter((item) => item.status === "published");
  const nowDay = utcDayNumber(now);
  const alerts: DeadlineAlert[] = [];

  for (const intake of intakes) {
    const closesAt = parseDate(intake["applicationClosesAt"]);
    if (!closesAt || closesAt.getTime() < now.getTime()) continue;
    const opensAt = parseDate(intake["applicationOpensAt"]);
    if (opensAt && now.getTime() < opensAt.getTime()) continue;
    const daysLeft = utcDayNumber(closesAt) - nowDay;
    if (daysLeft > DEADLINE_ALERT_DAYS) continue;
    alerts.push({
      collection: "rentrees",
      kind: "intake",
      kindLabel: "Rentrée",
      id: intake.id,
      title: itemTitle(intake),
      closesAtValue: String(intake["applicationClosesAt"]),
      closesAt,
      daysLeft: Math.max(0, daysLeft),
    });
  }

  for (const offer of offers) {
    const closesAt = parseDeadline(offer["deadline"]);
    if (!closesAt || closesAt.getTime() < now.getTime()) continue;
    const daysLeft = utcDayNumber(closesAt) - nowDay;
    if (daysLeft > DEADLINE_ALERT_DAYS) continue;
    alerts.push({
      collection: "offres",
      kind: "offer",
      kindLabel: "Offre",
      id: offer.id,
      title: itemTitle(offer),
      closesAtValue: String(offer["deadline"]),
      closesAt,
      daysLeft: Math.max(0, daysLeft),
    });
  }

  return alerts.sort((a, b) => a.closesAt.getTime() - b.closesAt.getTime());
}
