import { ApiError, apiGet, apiPost, apiRequest } from "./client";
import type {
  Album,
  Article,
  Faq,
  Intake,
  JobOffer,
  Partner,
  PressArticle,
  Project,
  Promotion,
  PublicPage,
  Testimonial,
  Training,
  TrainingCategory,
} from "./types";

// Une fonction par point d'accès public de l'API : les pages n'écrivent jamais d'adresse elles-mêmes.

const slug = (value: string) => encodeURIComponent(value);

export const publicApi = {
  page: (pageId: string) => apiGet<PublicPage>(`/pages/${slug(pageId)}`),
  trainings: () => apiGet<Training[]>("/trainings"),
  training: (trainingSlug: string) => apiGet<Training>(`/trainings/${slug(trainingSlug)}`),
  trainingCategories: () => apiGet<TrainingCategory[]>("/training-categories"),
  intakes: () => apiGet<Intake[]>("/intakes"),
  projects: () => apiGet<Project[]>("/projects"),
  project: (projectSlug: string) => apiGet<Project>(`/projects/${slug(projectSlug)}`),
  articles: () => apiGet<Article[]>("/articles"),
  article: (articleSlug: string) => apiGet<Article>(`/articles/${slug(articleSlug)}`),
  testimonials: () => apiGet<Testimonial[]>("/testimonials"),
  partners: () => apiGet<Partner[]>("/partners"),
  albums: () => apiGet<Album[]>("/albums"),
  pressArticles: () => apiGet<PressArticle[]>("/press-articles"),
  faqs: () => apiGet<Faq[]>("/faqs"),
  jobOffers: () => apiGet<JobOffer[]>("/job-offers"),
  jobOffer: (offerSlug: string) => apiGet<JobOffer>(`/job-offers/${slug(offerSlug)}`),
  promotions: () => apiGet<Promotion[]>("/promotions"),
};

/** Adresse publique de chaque formulaire (POST /forms/:form). */
export type FormRoute =
  | "contact"
  | "candidature-formation"
  | "candidature-emploi"
  | "candidature-spontanee"
  | "partenariat";

export interface FormReceipt {
  received: true;
  reference?: string;
}

export function submitForm(form: FormRoute, body: Record<string, unknown>) {
  return apiPost<FormReceipt>(`/forms/${form}`, body);
}

export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;

export interface UploadedAttachment {
  id: string;
  fileName: string;
  sizeBytes: number;
}

/** Envoie un PDF (CV, lettre) avant le formulaire qui y fait référence. */
export function uploadAttachment(file: File): Promise<UploadedAttachment> {
  if (file.type !== "application/pdf" || file.size > MAX_ATTACHMENT_BYTES) {
    return Promise.reject(
      new ApiError("Le fichier doit être un PDF de 2 Mo maximum.", 400, "INVALID_ATTACHMENT"),
    );
  }
  return apiRequest<UploadedAttachment>("/forms/attachments", {
    method: "POST",
    headers: { "Content-Type": "application/pdf", "X-File-Name": encodeURIComponent(file.name) },
    body: file,
  });
}

export function subscribeToNewsletter(email: string, source: string, captchaToken?: string) {
  return apiPost<{ subscribed: true }>("/newsletter/subscriptions", {
    email,
    source,
    website: "",
    captchaToken,
  });
}

export function unsubscribeFromNewsletter(token: string) {
  return apiPost<void>("/newsletter/unsubscribe", { token });
}

export function recordCookieConsent(
  visitorId: string,
  choices: { analytics: boolean; marketing: boolean },
  policyVersion: string,
) {
  return apiPost<{ recorded: true }>("/consents", { visitorId, choices, policyVersion });
}
