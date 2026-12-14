import cors from "cors";
import express, { type Express } from "express";
import { ExportActivityUseCase } from "./application/use-cases/activity/ExportActivityUseCase.js";
import { ListActivityUseCase } from "./application/use-cases/activity/ListActivityUseCase.js";
import { RecordActivityUseCase } from "./application/use-cases/activity/RecordActivityUseCase.js";
import { ConsentStatsUseCase, ListConsentsUseCase, RecordConsentUseCase } from "./application/use-cases/consents/ConsentUseCases.js";
import {
  ListCurrentIntakesUseCase,
  ListLivePromotionsUseCase,
  ListOpenJobOffersUseCase,
} from "./application/use-cases/content/CollectionRules.js";
import { contentUseCases, sluggedContentUseCases } from "./application/use-cases/content/contentModule.js";
import { TrainingCategoryUseCases } from "./application/use-cases/content/TrainingCategoryUseCases.js";
import { GetDashboardUseCase } from "./application/use-cases/dashboard/GetDashboardUseCase.js";
import { UploadDocumentUseCase } from "./application/use-cases/media/UploadDocumentUseCase.js";
import { UploadImageUseCase } from "./application/use-cases/media/UploadImageUseCase.js";
import { UploadVideoUseCase } from "./application/use-cases/media/UploadVideoUseCase.js";
import {
  DeleteSubscriberUseCase,
  ExportSubscribersUseCase,
  ListSubscribersUseCase,
  SubscribeUseCase,
  UnsubscribeUseCase,
  UpdateSubscriberUseCase,
} from "./application/use-cases/newsletter/NewsletterUseCases.js";
import { ListNotificationsUseCase } from "./application/use-cases/notifications/ListNotificationsUseCase.js";
import { MarkNotificationsReadUseCase } from "./application/use-cases/notifications/MarkNotificationsReadUseCase.js";
import { NotifyAdminsUseCase } from "./application/use-cases/notifications/NotifyAdminsUseCase.js";
import {
  GetPublicPageUseCase,
  GetSectionUseCase,
  ListPagesUseCase,
  SaveSectionUseCase,
} from "./application/use-cases/sections/SectionUseCases.js";
import {
  DownloadAttachmentUseCase,
  UploadAttachmentUseCase,
} from "./application/use-cases/submissions/AttachmentUseCases.js";
import { ExportSubmissionsUseCase } from "./application/use-cases/submissions/ExportSubmissionsUseCase.js";
import {
  DeleteSubmissionUseCase,
  ListSubmissionsUseCase,
  OpenSubmissionUseCase,
  RestoreSubmissionUseCase,
  SubmissionStatsUseCase,
  TrashSubmissionsUseCase,
  UpdateSubmissionUseCase,
} from "./application/use-cases/submissions/InboxUseCases.js";
import { createSubmissionPolicies } from "./application/use-cases/submissions/SubmissionPolicies.js";
import { SubmitFormUseCase } from "./application/use-cases/submissions/SubmitFormUseCase.js";
import { ActivateAccountUseCase } from "./application/use-cases/users/ActivateAccountUseCase.js";
import { ChangePasswordUseCase } from "./application/use-cases/users/ChangePasswordUseCase.js";
import { CreateUserUseCase } from "./application/use-cases/users/CreateUserUseCase.js";
import { DeleteUserUseCase } from "./application/use-cases/users/DeleteUserUseCase.js";
import { GetSessionUserUseCase } from "./application/use-cases/users/GetSessionUserUseCase.js";
import { GetUserUseCase } from "./application/use-cases/users/GetUserUseCase.js";
import { ListUsersUseCase } from "./application/use-cases/users/ListUsersUseCase.js";
import { LoginUseCase } from "./application/use-cases/users/LoginUseCase.js";
import { LoginWithGoogleUseCase } from "./application/use-cases/users/LoginWithGoogleUseCase.js";
import { LogoutUseCase } from "./application/use-cases/users/LogoutUseCase.js";
import { RefreshSessionUseCase } from "./application/use-cases/users/RefreshSessionUseCase.js";
import { RequestPasswordResetUseCase } from "./application/use-cases/users/RequestPasswordResetUseCase.js";
import { ResendInvitationUseCase } from "./application/use-cases/users/ResendInvitationUseCase.js";
import { ResetPasswordUseCase } from "./application/use-cases/users/ResetPasswordUseCase.js";
import { UpdateProfileUseCase } from "./application/use-cases/users/UpdateProfileUseCase.js";
import { UpdateUserUseCase } from "./application/use-cases/users/UpdateUserUseCase.js";
import type { ActivityEntityType } from "./domain/entities/activity/ActivityLog.js";
import { findSection } from "./domain/entities/sections/SectionCatalog.js";
import type { ActivityLogRepository } from "./domain/repositories/activity/ActivityLogRepository.js";
import type { CookieConsentRepository } from "./domain/repositories/consents/CookieConsentRepository.js";
import type {
  AlbumRepository,
  ArticleRepository,
  FaqRepository,
  IntakeRepository,
  JobOfferRepository,
  PartnerRepository,
  PressArticleRepository,
  ProjectRepository,
  PromotionRepository,
  TestimonialRepository,
  TrainingRepository,
} from "./domain/repositories/content/ContentRepositories.js";
import type { TrainingCategoryRepository } from "./domain/repositories/content/TrainingCategoryRepository.js";
import type { AttachmentRepository } from "./domain/repositories/media/AttachmentRepository.js";
import type { SubscriberRepository } from "./domain/repositories/newsletter/SubscriberRepository.js";
import type { NotificationRepository } from "./domain/repositories/notifications/NotificationRepository.js";
import type { PageSectionRepository } from "./domain/repositories/sections/PageSectionRepository.js";
import type { SubmissionRepository } from "./domain/repositories/submissions/SubmissionRepository.js";
import type { AccountActivationRepository } from "./domain/repositories/users/AccountActivationRepository.js";
import type { PasswordResetRepository } from "./domain/repositories/users/PasswordResetRepository.js";
import type { SessionRepository } from "./domain/repositories/users/SessionRepository.js";
import type { UserRepository } from "./domain/repositories/users/UserRepository.js";
import type { AttachmentStorage } from "./domain/services/media/AttachmentStorage.js";
import type { DocumentStorage } from "./domain/services/media/DocumentStorage.js";
import type { ImageStorage } from "./domain/services/media/ImageStorage.js";
import type { VideoStorage } from "./domain/services/media/VideoStorage.js";
import type { NewsletterMailer } from "./domain/services/newsletter/NewsletterMailer.js";
import type { NotificationMailer } from "./domain/services/notifications/NotificationMailer.js";
import type { CaptchaVerifier } from "./domain/services/security/CaptchaVerifier.js";
import type { GoogleIdTokenVerifier, GoogleOAuthClient } from "./domain/services/security/GoogleOAuth.js";
import type { SubmissionMailer } from "./domain/services/submissions/SubmissionMailer.js";
import type { AccountMailer } from "./domain/services/users/AccountMailer.js";
import { ALLOWED_ORIGINS, env } from "./infrastructure/config/index.js";
import { ActivityController } from "./infrastructure/web/controllers/activity/ActivityController.js";
import { ConsentController } from "./infrastructure/web/controllers/consents/ConsentController.js";
import { ContentController } from "./infrastructure/web/controllers/content/ContentController.js";
import { TrainingCategoryController } from "./infrastructure/web/controllers/content/TrainingCategoryController.js";
import { DashboardController } from "./infrastructure/web/controllers/dashboard/DashboardController.js";
import { UploadController } from "./infrastructure/web/controllers/media/UploadController.js";
import { NewsletterController } from "./infrastructure/web/controllers/newsletter/NewsletterController.js";
import { NotificationController } from "./infrastructure/web/controllers/notifications/NotificationController.js";
import { SectionController } from "./infrastructure/web/controllers/sections/SectionController.js";
import { SubmissionController } from "./infrastructure/web/controllers/submissions/SubmissionController.js";
import {
  DisabledGoogleIdTokenVerifier,
  DisabledGoogleOAuthClient,
  GoogleJwksIdTokenVerifier,
  HttpGoogleOAuthClient,
} from "./infrastructure/security/GoogleVerifiers.js";
import { AuthController } from "./infrastructure/web/controllers/users/AuthController.js";
import { GoogleAuthController } from "./infrastructure/web/controllers/users/GoogleAuthController.js";
import { ProfileController } from "./infrastructure/web/controllers/users/ProfileController.js";
import { UserController } from "./infrastructure/web/controllers/users/UserController.js";
import { ContentChangeBroadcaster } from "./infrastructure/web/live/ContentChangeBroadcaster.js";
import { createGuards } from "./infrastructure/web/middlewares/authenticate.js";
import { errorHandler, notFoundHandler } from "./infrastructure/web/middlewares/errorHandler.js";
import { originCheck } from "./infrastructure/web/middlewares/originCheck.js";
import { securityHeaders } from "./infrastructure/web/middlewares/securityHeaders.js";
import {
  albumSchemas,
  articleSchemas,
  faqSchemas,
  intakeSchemas,
  jobOfferSchemas,
  partnerSchemas,
  pressArticleSchemas,
  projectSchemas,
  promotionSchemas,
  testimonialSchemas,
  trainingSchemas,
} from "./infrastructure/web/validators/content/contentSchemas.js";
import { createApiRouter } from "./routes/index.js";
import type { ContentRouteOptions } from "./routes/content.route.js";
import {
  albumNotFound,
  articleNotFound,
  faqNotFound,
  intakeNotFound,
  jobOfferNotFound,
  partnerNotFound,
  pressArticleNotFound,
  projectNotFound,
  promotionNotFound,
  testimonialNotFound,
  trainingNotFound,
  DomainError,
} from "./domain/errors/DomainError.js";
import { logger } from "./utils/logger.js";

/** Dépôts des collections publiables. */
export interface ContentRepositories {
  trainings: TrainingRepository;
  intakes: IntakeRepository;
  projects: ProjectRepository;
  articles: ArticleRepository;
  testimonials: TestimonialRepository;
  partners: PartnerRepository;
  albums: AlbumRepository;
  pressArticles: PressArticleRepository;
  faqs: FaqRepository;
  jobOffers: JobOfferRepository;
  promotions: PromotionRepository;
}

export interface AppDependencies {
  userRepository: UserRepository;
  sessionRepository: SessionRepository;
  passwordResetRepository: PasswordResetRepository;
  accountActivationRepository: AccountActivationRepository;
  activityLogRepository: ActivityLogRepository;
  notificationRepository: NotificationRepository;
  sectionRepository: PageSectionRepository;
  trainingCategoryRepository: TrainingCategoryRepository;
  content: ContentRepositories;
  submissionRepository: SubmissionRepository;
  attachmentRepository: AttachmentRepository;
  subscriberRepository: SubscriberRepository;
  consentRepository: CookieConsentRepository;
  mailer: AccountMailer & NotificationMailer & SubmissionMailer & NewsletterMailer;
  captcha: CaptchaVerifier;
  /** Connexion Google injectée (tests) ; absente, elle est construite depuis l'environnement. */
  googleOAuth?:
    | {
        clientId: string;
        clientSecret: string;
        client: GoogleOAuthClient;
        verifier: GoogleIdTokenVerifier;
      }
    | undefined;
  imageStorage: ImageStorage;
  documentStorage: DocumentStorage;
  videoStorage: VideoStorage;
  attachmentStorage: AttachmentStorage;
  /** Dossier des fichiers publics à servir sous `/uploads`. Absent dans les tests, qui n'écrivent rien sur le disque. */
  uploadsDirectory?: string;
  /** Annonce les changements de contenu aux navigateurs ouverts. Le serveur fournit le sien pour pouvoir le fermer à l'arrêt. */
  contentChangeBroadcaster?: ContentChangeBroadcaster;
  checkDatabase: () => Promise<void>;
}

// Racine de composition : c'est le seul endroit où les cas d'usage reçoivent leurs dépendances concrètes.
// Les tests y injectent des dépôts en mémoire, le serveur (index.ts) les dépôts MySQL et l'envoi SMTP.
export function createApp(deps: AppDependencies): Express {
  const { userRepository, sessionRepository, content, mailer } = deps;
  const contentChangeBroadcaster = deps.contentChangeBroadcaster ?? new ContentChangeBroadcaster();

  const getSessionUser = new GetSessionUserUseCase(userRepository, sessionRepository);
  const guards = createGuards(getSessionUser);
  const sessionTtlMs = env.SESSION_TTL_HOURS * 60 * 60 * 1000;
  // Les e-mails de notification renvoient vers le back-office.
  const adminNotifier = new NotifyAdminsUseCase(userRepository, deps.notificationRepository, mailer, env.BACKOFFICE_URL);

  // --- Comptes, journal et notifications -------------------------------------------------------

  const authController = new AuthController({
    login: new LoginUseCase(userRepository, sessionRepository, sessionTtlMs),
    logout: new LogoutUseCase(sessionRepository),
    getSessionUser,
    requestPasswordReset: new RequestPasswordResetUseCase(userRepository, deps.passwordResetRepository, mailer),
    resetPassword: new ResetPasswordUseCase(userRepository, deps.passwordResetRepository, sessionRepository),
    activateAccount: new ActivateAccountUseCase(userRepository, deps.accountActivationRepository, sessionRepository, sessionTtlMs),
    refreshSession: new RefreshSessionUseCase(userRepository, sessionRepository, sessionTtlMs),
  });

  const googleClientId = deps.googleOAuth?.clientId ?? env.GOOGLE_CLIENT_ID;
  const googleClientSecret = deps.googleOAuth?.clientSecret ?? env.GOOGLE_CLIENT_SECRET;
  const googleConfigured = Boolean(googleClientId && googleClientSecret);
  const googleController = new GoogleAuthController(
    new LoginWithGoogleUseCase(
      userRepository,
      sessionRepository,
      deps.googleOAuth?.verifier ??
        (googleConfigured
          ? new GoogleJwksIdTokenVerifier(googleClientId!)
          : new DisabledGoogleIdTokenVerifier()),
      sessionTtlMs,
    ),
    deps.googleOAuth?.client ??
      (googleConfigured
        ? new HttpGoogleOAuthClient(googleClientId!, googleClientSecret!)
        : new DisabledGoogleOAuthClient()),
    {
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      publicUrl: env.PUBLIC_URL,
      backofficeUrl: env.BACKOFFICE_URL,
      secureCookies: env.NODE_ENV === "production",
    },
  );

  const userController = new UserController({
    list: new ListUsersUseCase(userRepository),
    get: new GetUserUseCase(userRepository),
    create: new CreateUserUseCase(userRepository, deps.accountActivationRepository, mailer),
    update: new UpdateUserUseCase(userRepository, sessionRepository),
    delete: new DeleteUserUseCase(userRepository),
    resendInvitation: new ResendInvitationUseCase(userRepository, deps.accountActivationRepository, mailer),
  });

  const profileController = new ProfileController({
    get: new GetUserUseCase(userRepository),
    update: new UpdateProfileUseCase(userRepository),
    changePassword: new ChangePasswordUseCase(userRepository, sessionRepository, sessionTtlMs),
  });

  // --- Contenus du site --------------------------------------------------------------------------

  const titleSlug = (fallback: string) => ({ source: (fields: { title: string }) => fields.title, fallback });

  const trainings = sluggedContentUseCases(content.trainings, trainingNotFound, titleSlug("formation"));
  const intakes = contentUseCases(content.intakes, intakeNotFound);
  const projects = sluggedContentUseCases(content.projects, projectNotFound, titleSlug("projet"));
  const articles = sluggedContentUseCases(content.articles, articleNotFound, titleSlug("actualite"));
  const jobOffers = sluggedContentUseCases(content.jobOffers, jobOfferNotFound, titleSlug("offre"));
  const promotions = contentUseCases(content.promotions, promotionNotFound);

  // Une entrée par collection : chemin d'API, cas d'usage, schémas. Ajouter une collection = une entrée.
  const collections: ContentRouteOptions[] = [
    { path: "trainings", slugged: true, controller: new ContentController({ useCases: trainings, names: { one: "training", many: "trainings" }, schemas: trainingSchemas }) },
    {
      path: "intakes",
      slugged: false,
      controller: new ContentController({
        useCases: { ...intakes, listPublished: new ListCurrentIntakesUseCase(content.intakes) },
        names: { one: "intake", many: "intakes" },
        schemas: intakeSchemas,
      }),
    },
    { path: "projects", slugged: true, controller: new ContentController({ useCases: projects, names: { one: "project", many: "projects" }, schemas: projectSchemas }) },
    { path: "articles", slugged: true, controller: new ContentController({ useCases: articles, names: { one: "article", many: "articles" }, schemas: articleSchemas }) },
    {
      path: "testimonials",
      slugged: false,
      controller: new ContentController({
        useCases: contentUseCases(content.testimonials, testimonialNotFound),
        names: { one: "testimonial", many: "testimonials" },
        schemas: testimonialSchemas,
      }),
    },
    {
      path: "partners",
      slugged: false,
      controller: new ContentController({
        useCases: contentUseCases(content.partners, partnerNotFound),
        names: { one: "partner", many: "partners" },
        schemas: partnerSchemas,
      }),
    },
    {
      path: "albums",
      slugged: false,
      controller: new ContentController({
        useCases: contentUseCases(content.albums, albumNotFound),
        names: { one: "album", many: "albums" },
        schemas: albumSchemas,
      }),
    },
    {
      path: "press-articles",
      slugged: false,
      controller: new ContentController({
        useCases: contentUseCases(content.pressArticles, pressArticleNotFound),
        names: { one: "pressArticle", many: "pressArticles" },
        schemas: pressArticleSchemas,
      }),
    },
    {
      path: "faqs",
      slugged: false,
      controller: new ContentController({
        useCases: contentUseCases(content.faqs, faqNotFound),
        names: { one: "faq", many: "faqs" },
        schemas: faqSchemas,
      }),
    },
    {
      path: "job-offers",
      slugged: true,
      controller: new ContentController({
        useCases: { ...jobOffers, listPublished: new ListOpenJobOffersUseCase(content.jobOffers) },
        names: { one: "jobOffer", many: "jobOffers" },
        schemas: jobOfferSchemas,
      }),
    },
    {
      path: "promotions",
      slugged: false,
      // Pop-up et diaporama de l'accueil : un réglage du site, réservé aux administrateurs (comme au Sénégal).
      editPermission: "settings.manage",
      deletePermission: "settings.manage",
      controller: new ContentController({
        useCases: { ...promotions, listPublished: new ListLivePromotionsUseCase(content.promotions) },
        names: { one: "promotion", many: "promotions" },
        schemas: promotionSchemas,
      }),
    },
  ];

  const sectionController = new SectionController({
    getPublicPage: new GetPublicPageUseCase(deps.sectionRepository),
    listPages: new ListPagesUseCase(deps.sectionRepository),
    getSection: new GetSectionUseCase(deps.sectionRepository),
    saveSection: new SaveSectionUseCase(deps.sectionRepository),
  });

  const trainingCategoryController = new TrainingCategoryController(
    new TrainingCategoryUseCases(deps.trainingCategoryRepository, content.trainings),
  );

  // --- Demandes reçues et audience ------------------------------------------------------------

  const subscribe = new SubscribeUseCase(deps.subscriberRepository, adminNotifier, mailer);

  const submissionController = new SubmissionController({
    submit: new SubmitFormUseCase({
      submissions: deps.submissionRepository,
      attachments: deps.attachmentRepository,
      policies: createSubmissionPolicies({ intakes: content.intakes, trainings: content.trainings, jobOffers: content.jobOffers }),
      captcha: deps.captcha,
      mailer,
      notifier: adminNotifier,
      // Inscription demandée depuis un formulaire : déjà inscrit n'est pas une erreur ici.
      subscribeToNewsletter: (email, source) =>
        subscribe
          .execute(email, source.replaceAll("_", "-"))
          .then(() => undefined)
          .catch((cause: unknown) => {
            if (cause instanceof DomainError && cause.code === "ALREADY_SUBSCRIBED") return;
            logger.error(`Inscription de ${email} à la newsletter impossible :`, cause);
          }),
    }),
    uploadAttachment: new UploadAttachmentUseCase(deps.attachmentRepository, deps.attachmentStorage),
    downloadAttachment: new DownloadAttachmentUseCase(deps.submissionRepository, deps.attachmentStorage),
    list: new ListSubmissionsUseCase(deps.submissionRepository),
    open: new OpenSubmissionUseCase(deps.submissionRepository),
    update: new UpdateSubmissionUseCase(deps.submissionRepository),
    trash: new TrashSubmissionsUseCase(deps.submissionRepository),
    restore: new RestoreSubmissionUseCase(deps.submissionRepository),
    delete: new DeleteSubmissionUseCase(deps.submissionRepository, deps.attachmentRepository, deps.attachmentStorage),
    export: new ExportSubmissionsUseCase(deps.submissionRepository),
    stats: new SubmissionStatsUseCase(deps.submissionRepository),
  });

  const newsletterController = new NewsletterController(
    {
      subscribe,
      unsubscribe: new UnsubscribeUseCase(deps.subscriberRepository),
      list: new ListSubscribersUseCase(deps.subscriberRepository),
      update: new UpdateSubscriberUseCase(deps.subscriberRepository),
      delete: new DeleteSubscriberUseCase(deps.subscriberRepository),
      export: new ExportSubscribersUseCase(deps.subscriberRepository),
    },
    deps.captcha,
  );

  const consentController = new ConsentController({
    record: new RecordConsentUseCase(deps.consentRepository),
    list: new ListConsentsUseCase(deps.consentRepository),
    stats: new ConsentStatsUseCase(deps.consentRepository),
  });

  const dashboardController = new DashboardController(
    new GetDashboardUseCase(
      {
        trainings: content.trainings,
        intakes: content.intakes,
        projects: content.projects,
        articles: content.articles,
        testimonials: content.testimonials,
        partners: content.partners,
        jobOffers: content.jobOffers,
      },
      deps.submissionRepository,
      deps.subscriberRepository,
    ),
  );

  const uploadController = new UploadController(
    new UploadImageUseCase(deps.imageStorage),
    new UploadDocumentUseCase(deps.documentStorage),
    new UploadVideoUseCase(deps.videoStorage),
  );

  // Éléments dont la suppression est suivie : lus avant d'être supprimés, pour garder leur nom au journal.
  const finders: Partial<Record<ActivityEntityType, (id: string) => Promise<unknown>>> = {
    training: (id) => content.trainings.findById(id),
    training_category: (id) => deps.trainingCategoryRepository.findById(id),
    intake: (id) => content.intakes.findById(id),
    project: (id) => content.projects.findById(id),
    article: (id) => content.articles.findById(id),
    testimonial: (id) => content.testimonials.findById(id),
    partner: (id) => content.partners.findById(id),
    album: (id) => content.albums.findById(id),
    press_article: (id) => content.pressArticles.findById(id),
    faq: (id) => content.faqs.findById(id),
    job_offer: (id) => content.jobOffers.findById(id),
    promotion: (id) => content.promotions.findById(id),
    submission: (id) => deps.submissionRepository.findById(id),
    subscriber: (id) => deps.subscriberRepository.findById(id),
    user: (id) => userRepository.findById(id),
  };

  // --- Application Express ---------------------------------------------------------------------

  const app = express();

  app.disable("x-powered-by");
  // Derrière un proxy (nginx, hébergeur), l'adresse IP du visiteur est lue dans X-Forwarded-For : sans cela,
  // tous les visiteurs partageraient la même limite de tentatives.
  if (env.TRUST_PROXY > 0) app.set("trust proxy", env.TRUST_PROXY);

  // `Content-Disposition` est exposé pour que le back-office lise le nom des fichiers téléchargés (exports).
  app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true, exposedHeaders: ["Content-Disposition"] }));
  app.use(originCheck);
  // 256 ko : une actualité peut contenir jusqu'à 20 blocs de texte de 5 000 caractères.
  app.use(express.json({ limit: "256kb" }));

  if (deps.uploadsDirectory) {
    app.use(
      "/uploads",
      express.static(deps.uploadsDirectory, {
        index: false,
        // Chaque fichier a un nom unique et n'est jamais modifié : le navigateur peut le garder en cache.
        immutable: true,
        maxAge: "1y",
        setHeaders: (res) => {
          res.setHeader("X-Content-Type-Options", "nosniff");
          // Autorise les frontends, servis depuis une autre origine, à afficher ces fichiers.
          res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
        },
      }),
    );
  }

  app.use(
    "/api/v1",
    securityHeaders,
    createApiRouter({
      guards,
      authController,
      googleController,
      userController,
      profileController,
      activityController: new ActivityController(
        new ListActivityUseCase(deps.activityLogRepository),
        new ExportActivityUseCase(deps.activityLogRepository),
      ),
      notificationController: new NotificationController({
        list: new ListNotificationsUseCase(deps.notificationRepository),
        markRead: new MarkNotificationsReadUseCase(deps.notificationRepository),
      }),
      dashboardController,
      sectionController,
      trainingCategoryController,
      collections,
      submissionController,
      newsletterController,
      consentController,
      uploadController,
      recordActivity: new RecordActivityUseCase(deps.activityLogRepository),
      resolveActivityEntity: (entityType, id) => {
        if (entityType === "page_section") {
          const [page = "", key = ""] = id.split(".");
          return Promise.resolve(findSection(page, key)?.section ?? null);
        }
        return finders[entityType]?.(id) ?? Promise.resolve(null);
      },
      contentChangeBroadcaster,
      checkDatabase: deps.checkDatabase,
    }),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
