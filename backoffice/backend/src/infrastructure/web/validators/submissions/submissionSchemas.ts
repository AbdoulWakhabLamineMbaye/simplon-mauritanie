import { z } from "zod";
import { EXPORT_FORMATS } from "../../../../application/shared/export.js";
import {
  ALL_SUBMISSION_STATUSES,
  ENGAGEMENT_TYPES,
  SUBMISSION_KINDS,
} from "../../../../domain/entities/submissions/Submission.js";
import { dateTime, email, nullable, queryBoolean, requiredText, text, uuid } from "../shared/fields.js";

// --- Formulaires publics ---------------------------------------------------------------------
// Chaque formulaire porte deux champs techniques, retirés avant d'atteindre le cas d'usage :
//  - `website` : piège à robots (honeypot), invisible pour un humain, il doit rester vide ;
//  - `captchaToken` : jeton anti-robot (reCAPTCHA, Turnstile) quand la vérification est activée.
// `consent` : la personne accepte le traitement de ses données (RGPD) ; obligatoire.

const technical = {
  website: z.string().max(500).optional(),
  captchaToken: z.string().max(4000).optional(),
  consent: z.literal(true, { message: "Vous devez accepter le traitement de vos données pour envoyer ce formulaire." }),
};

const phone = requiredText(30);
const fullName = requiredText(120);

export const contactFormSchema = z.strictObject({
  ...technical,
  fullName,
  email,
  phone: nullable(text(30).min(1)).default(null),
  subject: requiredText(120),
  message: requiredText(5000),
});

export const trainingApplicationFormSchema = z
  .strictObject({
    ...technical,
    intakeId: nullable(uuid).default(null),
    trainingId: nullable(uuid).default(null),
    civility: z.enum(["mme", "m", "other"]),
    firstName: requiredText(100),
    lastName: requiredText(100),
    birthDate: z.iso.date(),
    email,
    phone,
    city: requiredText(100),
    country: requiredText(100),
    currentStatus: z.enum(["student", "job_seeker", "employee", "intern", "other"]),
    educationLevel: z.enum(["none", "bepc", "bac", "bac_2", "licence", "master", "engineer", "doctorate"]),
    school: text(200).default(""),
    experience: text(2000).default(""),
    previousTrainings: text(2000).default(""),
    available: z.boolean(),
    constraints: text(1000).default(""),
    motivation: requiredText(3000),
    project: text(3000).default(""),
    skills: text(1000).default(""),
    interests: z.array(requiredText(80)).max(10).default([]),
  })
  .refine((form) => form.intakeId !== null || form.trainingId !== null, {
    message: "Choisissez la rentrée ou la formation visée.",
    path: ["intakeId"],
  });

export const jobApplicationFormSchema = z.strictObject({
  ...technical,
  jobOfferId: uuid,
  fullName,
  email,
  phone,
  address: text(300).default(""),
  motivation: text(5000).default(""),
  cvAttachmentId: uuid,
  coverLetterAttachmentId: nullable(uuid).default(null),
});

export const spontaneousApplicationFormSchema = z.strictObject({
  ...technical,
  fullName,
  email,
  phone,
  address: text(300).default(""),
  desiredPosition: text(160).default(""),
  message: text(5000).default(""),
  cvAttachmentId: uuid,
});

export const partnershipRequestFormSchema = z.strictObject({
  ...technical,
  engagementType: z.enum(ENGAGEMENT_TYPES),
  organization: requiredText(160),
  firstName: requiredText(100),
  lastName: requiredText(100),
  position: text(120).default(""),
  email,
  phone,
  sector: text(120).default(""),
  message: requiredText(5000),
  profilesSought: text(1000).default(""),
  headcount: nullable(z.number().int().min(1).max(10_000)).default(null),
  region: text(120).default(""),
  newsletterOptIn: z.boolean().default(false),
});

/** Schéma du formulaire public de chaque type de demande. */
export const SUBMISSION_FORM_SCHEMAS = {
  contact: contactFormSchema,
  training_application: trainingApplicationFormSchema,
  job_application: jobApplicationFormSchema,
  spontaneous_application: spontaneousApplicationFormSchema,
  partnership_request: partnershipRequestFormSchema,
} as const;

/** Adresse publique (/forms/:form) de chaque formulaire, en français comme les pages du site. */
export const FORM_ROUTES = {
  contact: "contact",
  "candidature-formation": "training_application",
  "candidature-emploi": "job_application",
  "candidature-spontanee": "spontaneous_application",
  partenariat: "partnership_request",
} as const satisfies Record<string, (typeof SUBMISSION_KINDS)[number]>;

// --- Back-office -------------------------------------------------------------------------------

export const submissionKindSchema = z.enum(SUBMISSION_KINDS);

export const submissionFilterSchema = z.object({
  kind: submissionKindSchema.optional(),
  status: z.enum(ALL_SUBMISSION_STATUSES as [string, ...string[]]).optional(),
  search: z.string().trim().max(120).optional(),
  from: dateTime.optional(),
  to: dateTime.optional(),
  unread: queryBoolean,
  trashed: queryBoolean,
});

export const updateSubmissionSchema = z
  .strictObject({ status: z.string().max(20).optional(), notes: z.string().max(10_000).optional() })
  .refine((changes) => changes.status !== undefined || changes.notes !== undefined, {
    message: "Aucune modification à enregistrer.",
  });

export const trashSubmissionsSchema = z.strictObject({ ids: z.array(uuid).min(1).max(200) });

export const exportFormatSchema = z.enum(EXPORT_FORMATS).default("xlsx");
