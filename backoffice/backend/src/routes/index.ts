import { Router } from "express";
import type { RecordActivityUseCase } from "../application/use-cases/activity/RecordActivityUseCase.js";
import type { ActivityController } from "../infrastructure/web/controllers/activity/ActivityController.js";
import type { ConsentController } from "../infrastructure/web/controllers/consents/ConsentController.js";
import type { TrainingCategoryController } from "../infrastructure/web/controllers/content/TrainingCategoryController.js";
import type { DashboardController } from "../infrastructure/web/controllers/dashboard/DashboardController.js";
import type { UploadController } from "../infrastructure/web/controllers/media/UploadController.js";
import type { NewsletterController } from "../infrastructure/web/controllers/newsletter/NewsletterController.js";
import type { NotificationController } from "../infrastructure/web/controllers/notifications/NotificationController.js";
import type { SectionController } from "../infrastructure/web/controllers/sections/SectionController.js";
import type { SubmissionController } from "../infrastructure/web/controllers/submissions/SubmissionController.js";
import type { AuthController } from "../infrastructure/web/controllers/users/AuthController.js";
import type { GoogleAuthController } from "../infrastructure/web/controllers/users/GoogleAuthController.js";
import type { ProfileController } from "../infrastructure/web/controllers/users/ProfileController.js";
import type { UserController } from "../infrastructure/web/controllers/users/UserController.js";
import type { ContentChangeBroadcaster } from "../infrastructure/web/live/ContentChangeBroadcaster.js";
import { HttpError } from "../infrastructure/web/middlewares/errorHandler.js";
import { notifyContentChange } from "../infrastructure/web/middlewares/notifyContentChange.js";
import { noStore } from "../infrastructure/web/middlewares/rateLimit.js";
import { recordActivity, type ActivityEntityResolver } from "../infrastructure/web/middlewares/recordActivity.js";
import { logger } from "../utils/logger.js";
import { createActivityRoutes } from "./activity.route.js";
import { createAudienceRoutes } from "./audience.route.js";
import { createAuthRoutes } from "./auth.route.js";
import { createContentRoutes, createTrainingCategoryRoutes, type ContentRouteOptions } from "./content.route.js";
import { createDashboardRoutes } from "./dashboard.route.js";
import { createLiveRoutes } from "./live.route.js";
import { createMediaRoutes } from "./media.route.js";
import { createNotificationRoutes } from "./notifications.route.js";
import { createProfileRoutes } from "./profile.route.js";
import { createSectionRoutes } from "./sections.route.js";
import { createSubmissionRoutes } from "./submissions.route.js";
import type { RouteGuards } from "./types.js";
import { createUserRoutes } from "./users.route.js";

export interface RouteDependencies {
  guards: RouteGuards;
  authController: AuthController;
  googleController: GoogleAuthController;
  backofficeUrl: string;
  userController: UserController;
  profileController: ProfileController;
  activityController: ActivityController;
  notificationController: NotificationController;
  dashboardController: DashboardController;
  sectionController: SectionController;
  trainingCategoryController: TrainingCategoryController;
  /** Collections publiables : une entrée par collection, toutes servies par les mêmes routes. */
  collections: ContentRouteOptions[];
  submissionController: SubmissionController;
  newsletterController: NewsletterController;
  consentController: ConsentController;
  uploadController: UploadController;
  recordActivity: RecordActivityUseCase;
  resolveActivityEntity: ActivityEntityResolver;
  contentChangeBroadcaster: ContentChangeBroadcaster;
  checkDatabase: () => Promise<void>;
}

// Chaque module déclare ses routes dans son propre fichier (<module>.route.ts) ; ce fichier les assemble.
// Les chemins sont relatifs à /api/v1 (voir main.ts) ; tout ce qui commence par /admin est réservé au back-office.
export function createApiRouter(deps: RouteDependencies): Router {
  const { guards } = deps;
  const api = Router();

  api.get("/health", async (_req, res) => {
    try {
      await deps.checkDatabase();
    } catch (cause) {
      logger.error("Base de données injoignable :", cause);
      throw new HttpError(503, "DATABASE_UNAVAILABLE", "La base de données est injoignable.");
    }
    res.json({ status: "ok" });
  });

  api.use(["/admin", "/auth", "/me"], noStore);
  api.use(notifyContentChange(deps.contentChangeBroadcaster));
  api.use(recordActivity(deps.recordActivity, deps.resolveActivityEntity));
  api.use(createLiveRoutes(deps.contentChangeBroadcaster));

  api.use(createAuthRoutes(deps.authController, deps.googleController, deps.backofficeUrl));
  api.use(createUserRoutes(deps.userController, guards));
  api.use(createProfileRoutes(deps.profileController, guards));
  api.use(createActivityRoutes(deps.activityController, guards));
  api.use(createNotificationRoutes(deps.notificationController, guards));
  api.use(createDashboardRoutes(deps.dashboardController, guards));

  api.use(createSectionRoutes(deps.sectionController, guards));
  api.use(createTrainingCategoryRoutes(deps.trainingCategoryController, guards));
  for (const collection of deps.collections) api.use(createContentRoutes(collection, guards));

  api.use(createSubmissionRoutes(deps.submissionController, guards));
  api.use(createAudienceRoutes(deps.newsletterController, deps.consentController, guards));
  api.use(createMediaRoutes(deps.uploadController, guards));

  return api;
}
