import type { RequestHandler } from "express";
import type { GetAudienceReportUseCase } from "../../../../application/use-cases/dashboard/GetAudienceReportUseCase.js";
import type { GetDashboardUseCase } from "../../../../application/use-cases/dashboard/GetDashboardUseCase.js";
import { currentUser } from "../../middlewares/authenticate.js";

export class DashboardController {
  private readonly getDashboard: GetDashboardUseCase;
  private readonly getAudienceReport: GetAudienceReportUseCase;

  constructor(getDashboard: GetDashboardUseCase, getAudienceReport: GetAudienceReportUseCase) {
    this.getDashboard = getDashboard;
    this.getAudienceReport = getAudienceReport;
  }

  /** Vue d'ensemble adaptée aux droits de l'utilisateur connecté. */
  get: RequestHandler = async (_req, res) => {
    res.json(await this.getDashboard.execute(currentUser(res)));
  };

  /** Rapport d'audience GA4, à part pour ne pas retarder la vue d'ensemble. */
  audience: RequestHandler = async (_req, res) => {
    res.json({ analytics: await this.getAudienceReport.execute() });
  };
}
