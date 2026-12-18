import type { AudienceReport } from "../../../domain/entities/audience/AudienceReport.js";
import type { AudienceAnalytics } from "../../../domain/services/audience/AudienceAnalytics.js";
import { logger } from "../../../utils/logger.js";

const AUDIENCE_DAYS = 30;

/** Rapport d'audience GA4 du tableau de bord, servi à part : la lenteur de Google ne retarde pas les compteurs. */
export class GetAudienceReportUseCase {
  private readonly audienceAnalytics: AudienceAnalytics;

  constructor(audienceAnalytics: AudienceAnalytics) {
    this.audienceAnalytics = audienceAnalytics;
  }

  async execute(): Promise<AudienceReport | null> {
    try {
      return await this.audienceAnalytics.report(AUDIENCE_DAYS);
    } catch (cause) {
      // Seule journalisation d'une panne GA4 : l'adaptateur lève l'erreur (avec sa cause) sans écrire dans le journal.
      logger.error("Rapport d’audience Google Analytics 4 indisponible :", cause);
      return null;
    }
  }
}
