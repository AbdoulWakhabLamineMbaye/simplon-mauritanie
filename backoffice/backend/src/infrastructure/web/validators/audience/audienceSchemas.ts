import { z } from "zod";
import { EXPORT_FORMATS } from "../../../../application/shared/export.js";
import { email, uuid } from "../shared/fields.js";

export const subscribeSchema = z.strictObject({
  email,
  /** Formulaire d'origine (« footer », « page-actualites »…), pour les statistiques. */
  source: z.string().trim().regex(/^[a-z0-9-]{1,50}$/).default("site"),
  website: z.string().max(500).optional(),
  captchaToken: z.string().max(4000).optional(),
});

export const unsubscribeSchema = z.strictObject({ token: z.string().min(20).max(200) });

export const updateSubscriberSchema = z.strictObject({ isActive: z.boolean() });

export const exportFormatSchema = z.enum(EXPORT_FORMATS).default("xlsx");

export const recordConsentSchema = z.strictObject({
  visitorId: uuid,
  choices: z.strictObject({ analytics: z.boolean(), marketing: z.boolean() }),
  policyVersion: z.string().trim().min(1).max(20),
});
