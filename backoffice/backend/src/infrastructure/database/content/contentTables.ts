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
} from "../../../domain/errors/DomainError.js";
import type { ArticleFields } from "../../../domain/entities/articles/Article.js";
import type { FaqFields } from "../../../domain/entities/faq/Faq.js";
import type { IntakeFields } from "../../../domain/entities/intakes/Intake.js";
import type { JobOfferFields } from "../../../domain/entities/jobs/JobOffer.js";
import type { AlbumFields } from "../../../domain/entities/media-library/Album.js";
import type { PressArticleFields } from "../../../domain/entities/media-library/PressArticle.js";
import type { PartnerFields } from "../../../domain/entities/partners/Partner.js";
import type { ProjectFields } from "../../../domain/entities/projects/Project.js";
import type { PromotionFields } from "../../../domain/entities/promotions/Promotion.js";
import type { TestimonialFields } from "../../../domain/entities/testimonials/Testimonial.js";
import type { TrainingFields } from "../../../domain/entities/trainings/Training.js";
import type { ContentTable } from "../shared/MysqlContentRepository.js";

// Correspondance entre les champs de chaque collection et les colonnes de sa table (voir les migrations).

const BY_ORDER = "t.display_order ASC, t.created_at DESC";

export const TRAININGS: ContentTable<TrainingFields> = {
  table: "trainings",
  columns: {
    title: "title",
    categoryId: "category_id",
    tag: "tag",
    summary: "summary",
    content: "content",
    icon: "icon",
    imageUrl: "image_url",
    duration: "duration",
    format: "format",
    location: "location",
    skills: "skills",
    careers: "careers",
    prerequisites: "prerequisites",
    applyUrl: "apply_url",
    isFeatured: "is_featured",
    displayOrder: "display_order",
  },
  json: ["content", "skills", "careers", "prerequisites"],
  booleans: ["isFeatured"],
  orderBy: BY_ORDER,
  notFound: trainingNotFound,
};

export const INTAKES: ContentTable<IntakeFields> = {
  table: "intakes",
  columns: {
    title: "title",
    trainingId: "training_id",
    description: "description",
    imageUrl: "image_url",
    campus: "campus",
    duration: "duration",
    applicationOpensAt: "application_opens_at",
    applicationClosesAt: "application_closes_at",
    startsAt: "starts_at",
    seats: "seats",
    applyUrl: "apply_url",
    displayOrder: "display_order",
  },
  // Les rentrées les plus proches d'abord.
  orderBy: "t.display_order ASC, t.starts_at IS NULL, t.starts_at ASC, t.created_at DESC",
  notFound: intakeNotFound,
};

export const PROJECTS: ContentTable<ProjectFields> = {
  table: "projects",
  columns: {
    title: "title",
    summary: "summary",
    description: "description",
    objectives: "objectives",
    results: "results",
    imageUrl: "image_url",
    gallery: "gallery",
    partnerNames: "partner_names",
    period: "period",
    location: "location",
    isFeatured: "is_featured",
    displayOrder: "display_order",
  },
  json: ["objectives", "results", "gallery"],
  booleans: ["isFeatured"],
  orderBy: BY_ORDER,
  notFound: projectNotFound,
};

export const ARTICLES: ContentTable<ArticleFields> = {
  table: "articles",
  columns: {
    title: "title",
    subtitle: "subtitle",
    excerpt: "excerpt",
    content: "content",
    coverImageUrl: "cover_image_url",
    gallery: "gallery",
    category: "category",
    linkUrl: "link_url",
    linkLabel: "link_label",
  },
  json: ["content", "gallery"],
  orderBy: "t.created_at DESC",
  publishedOrderBy: "t.published_at DESC",
  notFound: articleNotFound,
};

export const TESTIMONIALS: ContentTable<TestimonialFields> = {
  table: "testimonials",
  columns: {
    fullName: "full_name",
    position: "position",
    quote: "quote",
    photoUrl: "photo_url",
    videoUrl: "video_url",
    displayOrder: "display_order",
  },
  orderBy: BY_ORDER,
  notFound: testimonialNotFound,
};

export const PARTNERS: ContentTable<PartnerFields> = {
  table: "partners",
  columns: {
    name: "name",
    logoUrl: "logo_url",
    websiteUrl: "website_url",
    category: "category",
    description: "description",
    isFeatured: "is_featured",
    displayOrder: "display_order",
  },
  booleans: ["isFeatured"],
  orderBy: BY_ORDER,
  notFound: partnerNotFound,
};

export const ALBUMS: ContentTable<AlbumFields> = {
  table: "albums",
  columns: {
    title: "title",
    description: "description",
    category: "category",
    photos: "photos",
    takenOn: "taken_on",
    displayOrder: "display_order",
  },
  json: ["photos"],
  orderBy: "t.display_order ASC, t.taken_on IS NULL, t.taken_on DESC, t.created_at DESC",
  notFound: albumNotFound,
};

export const PRESS_ARTICLES: ContentTable<PressArticleFields> = {
  table: "press_articles",
  columns: {
    title: "title",
    outlet: "outlet",
    url: "url",
    excerpt: "excerpt",
    imageUrl: "image_url",
    publishedOn: "published_on",
  },
  orderBy: "t.published_on IS NULL, t.published_on DESC, t.created_at DESC",
  notFound: pressArticleNotFound,
};

export const FAQS: ContentTable<FaqFields> = {
  table: "faqs",
  columns: { question: "question", answer: "answer", scope: "scope", displayOrder: "display_order" },
  orderBy: "t.scope ASC, t.display_order ASC, t.created_at ASC",
  notFound: faqNotFound,
};

export const JOB_OFFERS: ContentTable<JobOfferFields> = {
  table: "job_offers",
  columns: {
    title: "title",
    summary: "summary",
    description: "description",
    contractType: "contract_type",
    location: "location",
    duration: "duration",
    startsOn: "starts_on",
    deadline: "deadline",
    imageUrl: "image_url",
    missions: "missions",
    profile: "profile",
    skills: "skills",
  },
  json: ["missions", "profile", "skills"],
  orderBy: "t.created_at DESC",
  publishedOrderBy: "t.deadline IS NULL, t.deadline ASC, t.published_at DESC",
  notFound: jobOfferNotFound,
};

export const PROMOTIONS: ContentTable<PromotionFields> = {
  table: "promotions",
  columns: {
    title: "title",
    kind: "kind",
    imageUrl: "image_url",
    mobileImageUrl: "mobile_image_url",
    imageAlt: "image_alt",
    headline: "headline",
    text: "text",
    ctaLabel: "cta_label",
    ctaUrl: "cta_url",
    videoUrl: "video_url",
    startsAt: "starts_at",
    endsAt: "ends_at",
    countdownTo: "countdown_to",
    countdownLabel: "countdown_label",
    frequency: "frequency",
    delaySeconds: "delay_seconds",
    durationSeconds: "duration_seconds",
    displayOrder: "display_order",
  },
  orderBy: "t.kind ASC, t.display_order ASC, t.created_at DESC",
  notFound: promotionNotFound,
};
