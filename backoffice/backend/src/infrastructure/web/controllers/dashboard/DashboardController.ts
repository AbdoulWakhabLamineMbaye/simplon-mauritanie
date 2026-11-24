import type { RequestHandler } from "express";
import type { GetDashboardUseCase } from "../../../../application/use-cases/dashboard/GetDashboardUseCase.js";
import { currentUser } from "../../middlewares/authenticate.js";

export class DashboardController {
  private readonly getDashboard: GetDashboardUseCase;

  constructor(getDashboard: GetDashboardUseCase) {
    this.getDashboard = getDashboard;
  }

  /** Vue d'ensemble adaptée aux droits de l'utilisateur connecté. */
  get: RequestHandler = async (_req, res) => {
    res.json(await this.getDashboard.execute(currentUser(res)));
  };
}
