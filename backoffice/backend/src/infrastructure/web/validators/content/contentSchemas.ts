import { z } from "zod";
import { FAQ_SCOPES } from "../../../../domain/entities/faq/Faq.js";
import { CONTRACT_TYPES, MAX_JOB_LIST_ITEMS } from "../../../../domain/entities/jobs/JobOffer.js";
import { MAX_ALBUM_PHOTOS } from "../../../../domain/entities/media-library/Album.js";
import { PARTNER_CATEGORIES } from "../../../../domain/entities/partners/Partner.js";
import { MAX_PROJECT_LIST_ITEMS, MAX_PROJECT_PHOTOS } from "../../../../domain/entities/projects/Project.js";
import { PROMOTION_FREQUENCIES, PROMOTION_KINDS } from "../../../../domain/entities/promotions/Promotion.js";
import { MAX_RICH_BLOCKS } from "../../../../domain/entities/shared/RichBlock.js";
import { MAX_TRAINING_LIST_ITEMS, TRAINING_FORMATS } from "../../../../domain/entities/trainings/Training.js";
import {
  dateTime,
  displayOrder,
  externalUrl,
  icon,
  imagePath,
  linkUrl,
  nullable,
  requiredText,
  status,
  stringList,
  text,
  uuid,
  videoUrl,
} from "../shared/fields.js";
import { richBlockSchema } from "../shared/richBlockSchema.js";

/**
 * Schémas de création (champs facultatifs complétés par `defaults`) et de modification (champs tous
 * facultatifs, au moins un présent) d'une collection, à partir de la description de ses champs.
 */
export function contentSchemas<S extends z.ZodRawShape>(shape: S, defaults: { [K in keyof S]?: unknown } = {}) {
  const full = z.strictObject({ ...shape, status });
  return {
    create: z.preprocess(
      (input) => (typeof input === "object" && input !== null && !Array.isArray(input) ? { ...defaults, ...input } : input),
      full,
    ),
    update: full
      .partial()
      .refine((changes) => Object.values(changes).some((value) => value !== undefined), {
        message: "Aucune modification à enregistrer.",
      }),
  };
}

const richBlocks = z.array(richBlockSchema).max(MAX_RICH_BLOCKS);
const photos = (max: number) => z.array(imagePath).max(max);

export const trainingSchemas = contentSchemas(
  {
    title: requiredText(180),
    categoryId: uuid,
    tag: requiredText(60),
    summary: requiredText(600),
    content: richBlocks.min(1),
    icon: nullable(icon),
    imageUrl: nullable(imagePath),
    duration: requiredText(80),
    format: z.enum(TRAINING_FORMATS),
    location: requiredText(160),
    skills: stringList(MAX_TRAINING_LIST_ITEMS),
    careers: stringList(MAX_TRAINING_LIST_ITEMS),
    prerequisites: stringList(MAX_TRAINING_LIST_ITEMS),
    applyUrl: nullable(linkUrl),
    isFeatured: z.boolean(),
    displayOrder,
  },
  {
    icon: null,
    imageUrl: null,
    format: "onsite",
    skills: [],
    careers: [],
    prerequisites: [],
    applyUrl: null,
    isFeatured: false,
    displayOrder: 0,
  },
);

export const intakeSchemas = contentSchemas(
  {
    title: requiredText(180),
    trainingId: nullable(uuid),
    description: requiredText(2000),
    imageUrl: nullable(imagePath),
    campus: requiredText(160),
    duration: requiredText(80),
    applicationOpensAt: dateTime,
    applicationClosesAt: dateTime,
    startsAt: dateTime,
    seats: nullable(z.number().int().min(1).max(10_000)),
    applyUrl: nullable(linkUrl),
    displayOrder,
  },
  {
    trainingId: null,
    imageUrl: null,
    seats: null,
    applyUrl: null,
    displayOrder: 0,
  },
);

export const projectSchemas = contentSchemas(
  {
    title: requiredText(180),
    summary: requiredText(600),
    description: requiredText(10_000),
    objectives: stringList(MAX_PROJECT_LIST_ITEMS).min(1),
    results: stringList(MAX_PROJECT_LIST_ITEMS),
    imageUrl: nullable(imagePath),
    gallery: photos(MAX_PROJECT_PHOTOS),
    partnerNames: requiredText(300),
    period: requiredText(60),
    location: requiredText(160),
    isFeatured: z.boolean(),
    displayOrder,
  },
  {
    results: [],
    imageUrl: null,
    gallery: [],
    isFeatured: false,
    displayOrder: 0,
  },
);

export const articleSchemas = contentSchemas(
  {
    title: requiredText(180),
    subtitle: text(240),
    excerpt: requiredText(600),
    content: richBlocks.min(1),
    coverImageUrl: nullable(imagePath),
    gallery: photos(MAX_PROJECT_PHOTOS),
    category: requiredText(60),
    linkUrl: nullable(linkUrl),
    linkLabel: text(60),
  },
  { subtitle: "", coverImageUrl: null, gallery: [], linkUrl: null, linkLabel: "" },
);

export const testimonialSchemas = contentSchemas(
  {
    fullName: requiredText(120),
    position: requiredText(160),
    quote: requiredText(1500),
    photoUrl: nullable(imagePath),
    videoUrl: nullable(videoUrl),
    displayOrder,
  },
  { photoUrl: null, videoUrl: null, displayOrder: 0 },
);

export const partnerSchemas = contentSchemas(
  {
    name: requiredText(160),
    logoUrl: nullable(imagePath),
    websiteUrl: nullable(externalUrl),
    category: z.enum(PARTNER_CATEGORIES),
    description: text(600),
    isFeatured: z.boolean(),
    displayOrder,
  },
  { logoUrl: null, websiteUrl: null, description: "", isFeatured: false, displayOrder: 0 },
);

export const albumSchemas = contentSchemas(
  {
    title: requiredText(180),
    description: text(1000),
    category: requiredText(60),
    photos: photos(MAX_ALBUM_PHOTOS).min(1),
    takenOn: nullable(dateTime),
    displayOrder,
  },
  { description: "", takenOn: null, displayOrder: 0 },
);

export const pressArticleSchemas = contentSchemas(
  {
    title: requiredText(240),
    outlet: requiredText(120),
    url: externalUrl,
    excerpt: requiredText(600),
    imageUrl: nullable(imagePath),
    publishedOn: dateTime,
  },
  { imageUrl: null },
);

export const faqSchemas = contentSchemas(
  {
    question: requiredText(300),
    answer: requiredText(3000),
    scope: z.enum(FAQ_SCOPES),
    displayOrder,
  },
  { scope: "general", displayOrder: 0 },
);

export const jobOfferSchemas = contentSchemas(
  {
    title: requiredText(180),
    summary: requiredText(600),
    description: requiredText(10_000),
    contractType: z.enum(CONTRACT_TYPES),
    location: requiredText(160),
    duration: text(80),
    startsOn: nullable(dateTime),
    deadline: dateTime,
    imageUrl: nullable(imagePath),
    missions: stringList(MAX_JOB_LIST_ITEMS).min(1),
    profile: stringList(MAX_JOB_LIST_ITEMS).min(1),
    skills: stringList(MAX_JOB_LIST_ITEMS),
  },
  {
    duration: "",
    startsOn: null,
    imageUrl: null,
    skills: [],
  },
);

export const promotionSchemas = contentSchemas(
  {
    title: requiredText(160),
    kind: z.enum(PROMOTION_KINDS),
    imageUrl: nullable(imagePath),
    mobileImageUrl: nullable(imagePath),
    imageAlt: text(255),
    headline: text(160),
    text: text(600),
    ctaLabel: text(60),
    ctaUrl: nullable(linkUrl),
    videoUrl: nullable(videoUrl),
    startsAt: nullable(dateTime),
    endsAt: nullable(dateTime),
    countdownTo: nullable(dateTime),
    countdownLabel: text(100),
    frequency: z.enum(PROMOTION_FREQUENCIES),
    delaySeconds: z.number().int().min(0).max(120),
    durationSeconds: z.number().int().min(3).max(60),
    displayOrder,
  },
  {
    imageUrl: null,
    mobileImageUrl: null,
    imageAlt: "",
    headline: "",
    text: "",
    ctaLabel: "",
    ctaUrl: null,
    videoUrl: null,
    startsAt: null,
    endsAt: null,
    countdownTo: null,
    countdownLabel: "",
    frequency: "session",
    delaySeconds: 2,
    durationSeconds: 8,
    displayOrder: 0,
  },
);

export const trainingCategorySchemas = {
  create: z.strictObject({
    name: requiredText(100),
    description: text(500).default(""),
    displayOrder: displayOrder.default(0),
  }),
  update: z
    .strictObject({ name: requiredText(100), description: text(500), displayOrder })
    .partial()
    .refine((changes) => Object.values(changes).some((value) => value !== undefined), {
      message: "Aucune modification à enregistrer.",
    }),
};

export const contentIdSchema = uuid;
export const contentSlugSchema = z.string().min(1).max(100);
