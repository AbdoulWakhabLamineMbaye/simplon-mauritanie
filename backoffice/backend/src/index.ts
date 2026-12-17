import path from "node:path";
import { PurgeOrphanAttachmentsUseCase } from "./application/use-cases/submissions/AttachmentUseCases.js";
import { env } from "./infrastructure/config/index.js";
import { MysqlActivityLogRepository } from "./infrastructure/database/activity/MysqlActivityLogRepository.js";
import { MysqlCookieConsentRepository } from "./infrastructure/database/consents/MysqlCookieConsentRepository.js";
import { createMysqlContentRepositories } from "./infrastructure/database/content/MysqlContentRepositories.js";
import { MysqlTrainingCategoryRepository } from "./infrastructure/database/content/MysqlTrainingCategoryRepository.js";
import { applyPendingMigrations } from "./infrastructure/database/migrator.js";
import { checkDbConnection, closeDb, pool } from "./infrastructure/database/mysql.js";
import { MysqlSubscriberRepository } from "./infrastructure/database/newsletter/MysqlSubscriberRepository.js";
import { MysqlNotificationRepository } from "./infrastructure/database/notifications/MysqlNotificationRepository.js";
import { MysqlPageSectionRepository } from "./infrastructure/database/sections/MysqlPageSectionRepository.js";
import { MysqlAttachmentRepository } from "./infrastructure/database/submissions/MysqlAttachmentRepository.js";
import { MysqlSubmissionRepository } from "./infrastructure/database/submissions/MysqlSubmissionRepository.js";
import { MysqlAccountActivationRepository } from "./infrastructure/database/users/MysqlAccountActivationRepository.js";
import { MysqlPasswordResetRepository } from "./infrastructure/database/users/MysqlPasswordResetRepository.js";
import { MysqlSessionRepository } from "./infrastructure/database/users/MysqlSessionRepository.js";
import { MysqlUserRepository } from "./infrastructure/database/users/MysqlUserRepository.js";
import {
  DisabledGa4AudienceAnalytics,
  Ga4AudienceAnalytics,
} from "./infrastructure/analytics/Ga4AudienceAnalytics.js";
import { createSmtpMailer } from "./infrastructure/mail/SmtpMailer.js";
import { DisabledCaptchaVerifier, SiteverifyCaptchaVerifier } from "./infrastructure/security/CaptchaVerifiers.js";
import {
  DisabledGoogleIdTokenVerifier,
  DisabledGoogleOAuthClient,
  GoogleJwksIdTokenVerifier,
  HttpGoogleOAuthClient,
} from "./infrastructure/security/GoogleVerifiers.js";
import { LocalAttachmentStorage } from "./infrastructure/storage/media/LocalAttachmentStorage.js";
import { LocalDocumentStorage } from "./infrastructure/storage/media/LocalDocumentStorage.js";
import { LocalImageStorage } from "./infrastructure/storage/media/LocalImageStorage.js";
import { LocalVideoStorage } from "./infrastructure/storage/media/LocalVideoStorage.js";
import { ContentChangeBroadcaster } from "./infrastructure/web/live/ContentChangeBroadcaster.js";
import { createApp } from "./main.js";
import { logger } from "./utils/logger.js";

// Point d'entrée du serveur : branche les adaptateurs concrets (MySQL, disque, SMTP) sur l'application.

try {
  await checkDbConnection();
  logger.info(`MySQL connecté (${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME})`);
} catch (err) {
  logger.error("Connexion à MySQL impossible. Le conteneur est-il démarré (npm run db:up) ?");
  logger.error(err);
  process.exit(1);
}

// Le schéma est mis à jour à chaque démarrage, avant d'accepter des requêtes : aucune commande manuelle
// n'est nécessaire sur un hébergement où l'on ne peut pas en lancer.
try {
  for (const file of await applyPendingMigrations()) logger.info(`Migration appliquée : ${file}`);
} catch (err) {
  logger.error("Migration de la base de données en erreur :");
  logger.error(err);
  process.exit(1);
}

const uploadsDirectory = path.resolve(env.UPLOAD_DIR);
const attachmentRepository = new MysqlAttachmentRepository(pool);
const attachmentStorage = new LocalAttachmentStorage(path.resolve(env.ATTACHMENTS_DIR));
const contentChangeBroadcaster = new ContentChangeBroadcaster();

const app = createApp({
  userRepository: new MysqlUserRepository(pool),
  sessionRepository: new MysqlSessionRepository(pool),
  passwordResetRepository: new MysqlPasswordResetRepository(pool),
  accountActivationRepository: new MysqlAccountActivationRepository(pool),
  activityLogRepository: new MysqlActivityLogRepository(pool),
  notificationRepository: new MysqlNotificationRepository(pool),
  sectionRepository: new MysqlPageSectionRepository(pool),
  trainingCategoryRepository: new MysqlTrainingCategoryRepository(pool),
  content: createMysqlContentRepositories(pool),
  submissionRepository: new MysqlSubmissionRepository(pool),
  attachmentRepository,
  subscriberRepository: new MysqlSubscriberRepository(pool),
  consentRepository: new MysqlCookieConsentRepository(pool),
  audienceAnalytics:
    env.GA4_PROPERTY_ID && env.GA4_SERVICE_ACCOUNT_EMAIL && env.GA4_SERVICE_ACCOUNT_PRIVATE_KEY
      ? new Ga4AudienceAnalytics({
          propertyId: env.GA4_PROPERTY_ID,
          clientEmail: env.GA4_SERVICE_ACCOUNT_EMAIL,
          privateKey: env.GA4_SERVICE_ACCOUNT_PRIVATE_KEY,
        })
      : new DisabledGa4AudienceAnalytics(),
  imageStorage: new LocalImageStorage(uploadsDirectory),
  documentStorage: new LocalDocumentStorage(uploadsDirectory),
  videoStorage: new LocalVideoStorage(uploadsDirectory),
  attachmentStorage,
  uploadsDirectory,
  contentChangeBroadcaster,
  captcha: env.CAPTCHA_SECRET
    ? new SiteverifyCaptchaVerifier(env.CAPTCHA_SECRET, env.CAPTCHA_VERIFY_URL)
    : new DisabledCaptchaVerifier(),
  googleOAuth:
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? {
          clientId: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
          client: new HttpGoogleOAuthClient(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET),
          verifier: new GoogleJwksIdTokenVerifier(env.GOOGLE_CLIENT_ID),
        }
      : {
          client: new DisabledGoogleOAuthClient(),
          verifier: new DisabledGoogleIdTokenVerifier(),
        },
  mailer: createSmtpMailer({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    startTls: env.SMTP_STARTTLS,
    auth:
      env.SMTP_AUTH && env.SMTP_USERNAME && env.SMTP_PASSWORD
        ? { user: env.SMTP_USERNAME, pass: env.SMTP_PASSWORD }
        : undefined,
    from: env.MAIL_FROM,
    activationUrl: `${env.BACKOFFICE_URL}/activation`,
    passwordResetUrl: `${env.BACKOFFICE_URL}/reinitialisation`,
    unsubscribeUrl: `${env.SITE_URL}/newsletter/desinscription`,
  }),
  checkDatabase: checkDbConnection,
});

if (!env.CAPTCHA_SECRET && env.NODE_ENV === "production") {
  logger.warn("CAPTCHA_SECRET est vide : les formulaires publics ne sont protégés que par le piège à robots et le débit.");
}

const server = app.listen(env.PORT, () => {
  logger.info(`API disponible sur http://localhost:${env.PORT}/api/v1`);
});

server.on("error", (err) => {
  logger.error("Démarrage du serveur impossible :", err);
  process.exit(1);
});

// Toutes les heures : suppression des pièces jointes de formulaires abandonnés depuis plus de 24 heures.
const purgeOrphans = new PurgeOrphanAttachmentsUseCase(attachmentRepository, attachmentStorage);
const purgeTimer = setInterval(() => {
  purgeOrphans
    .execute()
    .then((count) => count > 0 && logger.info(`${count} pièce(s) jointe(s) abandonnée(s) supprimée(s).`))
    .catch((err: unknown) => logger.error("Nettoyage des pièces jointes impossible :", err));
}, 60 * 60 * 1000).unref();

function shutdown(signal: string): void {
  logger.info(`${signal} reçu, arrêt du serveur...`);
  clearInterval(purgeTimer);
  // Les flux d'événements restent ouverts indéfiniment : sans les fermer, `server.close` n'aboutirait jamais.
  contentChangeBroadcaster.close();
  server.close(() => {
    closeDb()
      .catch((err: unknown) => logger.error("Fermeture du pool MySQL en erreur :", err))
      .finally(() => process.exit(0));
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
