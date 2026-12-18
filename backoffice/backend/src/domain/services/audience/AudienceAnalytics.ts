import type { AudienceReport } from "../../entities/audience/AudienceReport.js";

/** Port du rapport d'audience (Google Analytics 4 Data API). */
export interface AudienceAnalytics {
  /**
   * Chiffres des `days` derniers jours (aujourd'hui inclus), ou `null` si la source
   * n'est pas configurée. Rejette si le service répond mal ou est injoignable.
   */
  report(days: number): Promise<AudienceReport | null>;
}
