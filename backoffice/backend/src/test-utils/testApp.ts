import type { Express } from "express";
import request from "supertest";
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
} from "../domain/errors/DomainError.js";
import type { AudienceAnalytics } from "../domain/services/audience/AudienceAnalytics.js";
import { DisabledGa4AudienceAnalytics } from "../infrastructure/analytics/Ga4AudienceAnalytics.js";
import type { User } from "../domain/entities/users/User.js";
import { createApp, type AppDependencies, type ContentRepositories } from "../main.js";
import { buildUser, TEST_PASSWORD } from "./factories/user.factory.js";
import { FakeMailer } from "./FakeMailer.js";
import { InMemoryActivityLogRepository } from "./InMemoryActivityLogRepository.js";
import { InMemoryCookieConsentRepository, InMemorySubscriberRepository } from "./InMemoryAudienceRepositories.js";
import {
  InMemoryContentRepository,
  InMemorySluggedContentRepository,
  InMemoryTrainingRepository,
} from "./InMemoryContentRepository.js";
import {
  FakeCaptchaVerifier,
  InMemoryAttachmentStorage,
  InMemoryDocumentStorage,
  InMemoryImageStorage,
  InMemoryVideoStorage,
} from "./InMemoryMedia.js";
import {
  DisabledGoogleIdTokenVerifier,
  DisabledGoogleOAuthClient,
} from "../infrastructure/security/GoogleVerifiers.js";
import { InMemoryNotificationRepository } from "./InMemoryNotificationRepository.js";
import {
  InMemoryAccountActivationRepository,
  InMemoryPasswordResetRepository,
  InMemorySessionRepository,
  InMemoryUserRepository,
} from "./InMemoryRepositories.js";
import { InMemoryPageSectionRepository, InMemoryTrainingCategoryRepository } from "./InMemorySiteRepositories.js";
import { InMemoryAttachmentRepository, InMemorySubmissionRepository } from "./InMemorySubmissionRepositories.js";

export const API = "/api/v1";

/** Dépôts en mémoire de toutes les collections publiables. */
export function inMemoryContent(users: InMemoryUserRepository): ContentRepositories {
  return {
    trainings: new InMemoryTrainingRepository(users, { notFound: trainingNotFound }),
    intakes: new InMemoryContentRepository(users, { notFound: intakeNotFound }),
    projects: new InMemorySluggedContentRepository(users, { notFound: projectNotFound }),
    articles: new InMemorySluggedContentRepository(users, { notFound: articleNotFound }),
    testimonials: new InMemoryContentRepository(users, { notFound: testimonialNotFound }),
    partners: new InMemoryContentRepository(users, { notFound: partnerNotFound }),
    albums: new InMemoryContentRepository(users, { notFound: albumNotFound }),
    pressArticles: new InMemoryContentRepository(users, { notFound: pressArticleNotFound }),
    faqs: new InMemoryContentRepository(users, { notFound: faqNotFound }),
    jobOffers: new InMemorySluggedContentRepository(users, { notFound: jobOfferNotFound }),
    promotions: new InMemoryContentRepository(users, { notFound: promotionNotFound }),
  };
}

/** Application complète branchée sur des dépôts en mémoire, avec un compte de chaque rôle. */
export async function buildTestApp(
  googleOAuth?: AppDependencies["googleOAuth"],
  audienceAnalytics: AudienceAnalytics = new DisabledGa4AudienceAnalytics(),
) {
  const superAdmin = await buildUser({ role: "super_admin" });
  const admin = await buildUser({ role: "admin" });
  const editor = await buildUser({ role: "editor" });
  const userRepository = new InMemoryUserRepository([superAdmin, admin, editor]);
  const mailer = new FakeMailer();
  const captcha = new FakeCaptchaVerifier();
  const imageStorage = new InMemoryImageStorage();
  const attachmentStorage = new InMemoryAttachmentStorage();
  const activityLogRepository = new InMemoryActivityLogRepository();
  const notificationRepository = new InMemoryNotificationRepository();
  const submissionRepository = new InMemorySubmissionRepository();
  const attachmentRepository = new InMemoryAttachmentRepository();
  const subscriberRepository = new InMemorySubscriberRepository();
  const consentRepository = new InMemoryCookieConsentRepository();
  const sectionRepository = new InMemoryPageSectionRepository(userRepository);
  const trainingCategoryRepository = new InMemoryTrainingCategoryRepository();
  const content = inMemoryContent(userRepository);
  const sessionRepository = new InMemorySessionRepository();

  const app = createApp({
    userRepository,
    sessionRepository,
    passwordResetRepository: new InMemoryPasswordResetRepository(),
    accountActivationRepository: new InMemoryAccountActivationRepository(),
    activityLogRepository,
    notificationRepository,
    sectionRepository,
    trainingCategoryRepository,
    content,
    submissionRepository,
    attachmentRepository,
    subscriberRepository,
    consentRepository,
    audienceAnalytics,
    mailer,
    captcha,
    googleOAuth: googleOAuth ?? {
      client: new DisabledGoogleOAuthClient(),
      verifier: new DisabledGoogleIdTokenVerifier(),
    },
    imageStorage,
    documentStorage: new InMemoryDocumentStorage(),
    videoStorage: new InMemoryVideoStorage(),
    attachmentStorage,
    checkDatabase: async () => {},
  });

  return {
    app,
    superAdmin,
    admin,
    editor,
    mailer,
    captcha,
    imageStorage,
    attachmentStorage,
    userRepository,
    sessionRepository,
    activityLogRepository,
    notificationRepository,
    submissionRepository,
    attachmentRepository,
    subscriberRepository,
    consentRepository,
    audienceAnalytics,
    sectionRepository,
    trainingCategoryRepository,
    content,
  };
}

/** Active un compte avec le jeton reçu par e-mail : l'agent renvoyé est connecté avec ce compte. */
export async function activateAccount(app: Express, token: string, password = "Passer1@") {
  const agent = request.agent(app);
  await agent.post(`${API}/auth/activate`).send({ token, password }).expect(200);
  return agent;
}

/** Agent HTTP qui conserve le cookie de session de l'utilisateur connecté. */
export async function loginAs(app: Express, email: string, password = TEST_PASSWORD) {
  const agent = request.agent(app);
  await agent.post(`${API}/auth/login`).send({ email, password }).expect(200);
  return agent;
}

export type Agent = Awaited<ReturnType<typeof loginAs>>;

export async function loginAsUser(app: Express, user: User) {
  return loginAs(app, user.email);
}

/** Premiers octets d'une image PNG et d'un PDF : de quoi passer la détection de format. */
export const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
export const PDF = Buffer.from("%PDF-1.7\n%test\n", "latin1");

/** Envoie une image avec l'agent et renvoie son adresse publique. */
export async function uploadImage(agent: Agent): Promise<string> {
  const response = await agent.post(`${API}/admin/uploads/images`).set("Content-Type", "image/png").send(PNG).expect(201);
  return response.body.url as string;
}
