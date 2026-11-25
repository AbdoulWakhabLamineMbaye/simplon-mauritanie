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
    categoryId: nullable(uuid),
    tag: text(60),
    summary: text(600),
    content: richBlocks,
    icon: nullable(icon),
    imageUrl: nullable(imagePath),
    duration: text(80),
    format: z.enum(TRAINING_FORMATS),
    location: text(160),
    skills: stringList(MAX_TRAINING_LIST_ITEMS),
    careers: stringList(MAX_TRAINING_LIST_ITEMS),
    prerequisites: stringList(MAX_TRAINING_LIST_ITEMS),
    applyUrl: nullable(linkUrl),
    isFeatured: z.boolean(),
    displayOrder,
  },
  {
    categoryId: null,
    tag: "",
    summary: "",
    content: [],
    icon: null,
    imageUrl: null,
    duration: "",
    format: "onsite",
    location: "",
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
    description: text(2000),
    imageUrl: nullable(imagePath),
    campus: text(160),
    duration: text(80),
    applicationOpensAt: nullable(dateTime),
    applicationClosesAt: nullable(dateTime),
    startsAt: nullable(dateTime),
    seats: nullable(z.number().int().min(1).max(10_000)),
    applyUrl: nullable(linkUrl),
    displayOrder,
  },
  {
    trainingId: null,
    description: "",
    imageUrl: null,
    campus: "",
    duration: "",
    applicationOpensAt: null,
    applicationClosesAt: null,
    startsAt: null,
    seats: null,
    applyUrl: null,
    displayOrder: 0,
  },
);

export const projectSchemas = contentSchemas(
  {
    title: requiredText(180),
    summary: text(600),
    description: text(10_000),
    objectives: stringList(MAX_PROJECT_LIST_ITEMS),
    results: stringList(MAX_PROJECT_LIST_ITEMS),
    imageUrl: nullable(imagePath),
    gallery: photos(MAX_PROJECT_PHOTOS),
    partnerNames: text(300),
    period: text(60),
    location: text(160),
    isFeatured: z.boolean(),
    displayOrder,
  },
  {
    summary: "",
    description: "",
    objectives: [],
    results: [],
    imageUrl: null,
    gallery: [],
    partnerNames: "",
    period: "",
    location: "",
    isFeatured: false,
    displayOrder: 0,
  },
);

export const articleSchemas = contentSchemas(
  {
    title: requiredText(180),
    subtitle: text(240),
    excerpt: text(600),
    content: richBlocks,
    coverImageUrl: nullable(imagePath),
    gallery: photos(MAX_PROJECT_PHOTOS),
    category: text(60),
    linkUrl: nullable(linkUrl),
    linkLabel: text(60),
  },
  { subtitle: "", excerpt: "", content: [], coverImageUrl: null, gallery: [], category: "", linkUrl: null, linkLabel: "" },
);

export const testimonialSchemas = contentSchemas(
  {
    fullName: requiredText(120),
    position: text(160),
    quote: requiredText(1500),
    photoUrl: nullable(imagePath),
    videoUrl: nullable(videoUrl),
    displayOrder,
  },
  { position: "", photoUrl: null, videoUrl: null, displayOrder: 0 },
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
    category: text(60),
    photos: photos(MAX_ALBUM_PHOTOS),
    takenOn: nullable(dateTime),
    displayOrder,
  },
  { description: "", category: "", photos: [], takenOn: null, displayOrder: 0 },
);

export const pressArticleSchemas = contentSchemas(
  {
    title: requiredText(240),
    outlet: requiredText(120),
    url: externalUrl,
    excerpt: text(600),
    imageUrl: nullable(imagePath),
    publishedOn: nullable(dateTime),
  },
  { excerpt: "", imageUrl: null, publishedOn: null },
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
    summary: text(600),
    description: text(10_000),
    contractType: z.enum(CONTRACT_TYPES),
    location: text(160),
    duration: text(80),
    startsOn: nullable(dateTime),
    deadline: nullable(dateTime),
    imageUrl: nullable(imagePath),
    missions: stringList(MAX_JOB_LIST_ITEMS),
    profile: stringList(MAX_JOB_LIST_ITEMS),
    skills: stringList(MAX_JOB_LIST_ITEMS),
  },
  {
    summary: "",
    description: "",
    location: "",
    duration: "",
    startsOn: null,
    deadline: null,
    imageUrl: null,
    missions: [],
    profile: [],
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
