import type { components } from "./schema";

// Données publiques renvoyées par l'API : générées depuis le contrat OpenAPI
// (`backoffice/backend/openapi.yaml`), ne pas les redéfinir à la main.

type Schemas = components["schemas"];

export type RichBlock = Schemas["RichBlock"];
export type TrainingCategory = Schemas["TrainingCategory"];
export type TrainingFormat = Schemas["TrainingFormat"];
export type Training = Schemas["Training"];
export type IntakePhase = Schemas["IntakePhase"];
export type Intake = Schemas["Intake"];
export type Project = Schemas["Project"];
export type Article = Schemas["Article"];
export type Testimonial = Schemas["Testimonial"];
export type PartnerCategory = Schemas["PartnerCategory"];
export type Partner = Schemas["Partner"];
export type Album = Schemas["Album"];
export type PressArticle = Schemas["PressArticle"];
export type FaqScope = Schemas["FaqScope"];
export type Faq = Schemas["Faq"];
export type ContractType = Schemas["ContractType"];
export type JobOffer = Schemas["JobOffer"];
export type PromotionFrequency = Schemas["PromotionFrequency"];
export type Promotion = Schemas["Promotion"];

/** Contenu publié d'une page : une entrée par section visible (voir le catalogue des sections de l'API). */
export type PublicPage = Schemas["PublicPage"];

/** Reçus de formulaires publics et pièces jointes, tels que renvoyés par l'API. */
export type FormReceipt = Schemas["FormReceipt"];
export type UploadedAttachment = Schemas["UploadedAttachment"];
export type NewsletterSubscriptionRequest = Schemas["NewsletterSubscriptionRequest"];
export type CookieConsentRequest = Schemas["CookieConsentRequest"];
