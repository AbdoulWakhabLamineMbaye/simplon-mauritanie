// Données publiques renvoyées par l'API (voir docs/api.md). Les dates arrivent en chaînes ISO 8601,
// les fichiers en adresses complètes. Le site ne reçoit jamais l'auteur ni le statut d'un contenu.

export type RichBlock =
  { type: "paragraph"; lead: string; text: string } | { type: "list"; items: string[] };

interface Published {
  id: string;
  publishedAt: string | null;
}

export interface TrainingCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
}

export type TrainingFormat = "onsite" | "hybrid" | "online";

export interface Training extends Published {
  slug: string;
  title: string;
  categoryId: string | null;
  tag: string;
  summary: string;
  content: RichBlock[];
  icon: string | null;
  imageUrl: string | null;
  duration: string;
  format: TrainingFormat;
  location: string;
  skills: string[];
  careers: string[];
  prerequisites: string[];
  applyUrl: string | null;
  isFeatured: boolean;
  displayOrder: number;
}

export type IntakePhase = "upcoming" | "open" | "closed";

export interface Intake extends Published {
  title: string;
  trainingId: string | null;
  description: string;
  imageUrl: string | null;
  campus: string;
  duration: string;
  applicationOpensAt: string | null;
  applicationClosesAt: string | null;
  startsAt: string | null;
  seats: number | null;
  applyUrl: string | null;
  displayOrder: number;
  phase: IntakePhase;
}

export interface Project extends Published {
  slug: string;
  title: string;
  summary: string;
  description: string;
  objectives: string[];
  results: string[];
  imageUrl: string | null;
  gallery: string[];
  partnerNames: string;
  period: string;
  location: string;
  isFeatured: boolean;
  displayOrder: number;
}

export interface Article extends Published {
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content: RichBlock[];
  coverImageUrl: string | null;
  gallery: string[];
  category: string;
  linkUrl: string | null;
  linkLabel: string;
}

export interface Testimonial extends Published {
  fullName: string;
  position: string;
  quote: string;
  photoUrl: string | null;
  videoUrl: string | null;
  displayOrder: number;
}

export type PartnerCategory =
  "recruiter" | "pedagogical" | "social_impact" | "funder" | "institutional";

export interface Partner extends Published {
  name: string;
  logoUrl: string | null;
  websiteUrl: string | null;
  category: PartnerCategory;
  description: string;
  isFeatured: boolean;
  displayOrder: number;
}

export interface Album extends Published {
  title: string;
  description: string;
  category: string;
  photos: string[];
  takenOn: string | null;
  displayOrder: number;
}

export interface PressArticle extends Published {
  title: string;
  outlet: string;
  url: string;
  excerpt: string;
  imageUrl: string | null;
  publishedOn: string | null;
}

export type FaqScope = "general" | "trainings" | "intakes" | "solutions" | "partnerships";

export interface Faq extends Published {
  question: string;
  answer: string;
  scope: FaqScope;
  displayOrder: number;
}

export type ContractType = "cdi" | "cdd" | "internship" | "freelance" | "volunteer";

export interface JobOffer extends Published {
  slug: string;
  title: string;
  summary: string;
  description: string;
  contractType: ContractType;
  location: string;
  duration: string;
  startsOn: string | null;
  deadline: string | null;
  imageUrl: string | null;
  missions: string[];
  profile: string[];
  skills: string[];
}

export type PromotionFrequency = "always" | "session" | "daily" | "once";

export interface Promotion extends Published {
  title: string;
  kind: "popup" | "slide";
  imageUrl: string | null;
  mobileImageUrl: string | null;
  imageAlt: string;
  headline: string;
  text: string;
  ctaLabel: string;
  ctaUrl: string | null;
  videoUrl: string | null;
  startsAt: string | null;
  endsAt: string | null;
  countdownTo: string | null;
  countdownLabel: string;
  frequency: PromotionFrequency;
  delaySeconds: number;
  durationSeconds: number;
  displayOrder: number;
}

/** Contenu publié d'une page : une entrée par section visible (voir le catalogue des sections de l'API). */
export interface PublicPage {
  page: string;
  sections: Record<string, Record<string, unknown>>;
}
