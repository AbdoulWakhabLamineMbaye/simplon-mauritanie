import { z } from "zod";
import { DOCUMENT_PATH_PATTERN } from "../../../../domain/entities/media/Document.js";
import { IMAGE_PATH_PATTERN } from "../../../../domain/entities/media/Image.js";
import { VIDEO_PATH_PATTERN } from "../../../../domain/entities/media/Video.js";
import { ICON_NAMES } from "../../../../domain/entities/shared/icons.js";
import { PUBLICATION_STATUSES } from "../../../../domain/entities/shared/Publication.js";
import { toStoredMediaPath } from "../../mediaUrls.js";

// Briques de validation réutilisées par tous les schémas (DRY). Les messages d'erreur sont traduits
// en français par errorHandler.ts.

export const text = (max: number) => z.string().trim().max(max);
export const requiredText = (max: number) => z.string().trim().min(1).max(max);

/** Image envoyée via POST /admin/uploads/images : aucun lien externe n'est accepté. */
export const imagePath = z.string().max(2048).transform(toStoredMediaPath).pipe(z.string().regex(IMAGE_PATH_PATTERN));
export const documentPath = z
  .string()
  .max(2048)
  .transform(toStoredMediaPath)
  .pipe(z.string().regex(DOCUMENT_PATH_PATTERN));

/** Lien « https://… » ou chemin interne du site (« /formations »). Les schémas javascript: & co. sont refusés. */
export const linkUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => /^https?:\/\/[^\s]+$/i.test(value) || /^\/(?!\/)[^\s]*$/.test(value), {
    message: "Le lien doit commencer par https:// ou par / pour une page du site.",
  });

/** Lien vers un site externe uniquement. */
export const externalUrl = z.url({ protocol: /^https?$/ }).max(2048);

/** Vidéo envoyée (MP4, WebM) ou lien YouTube / Vimeo. */
export const videoUrl = z.union([
  z.string().max(2048).transform(toStoredMediaPath).pipe(z.string().regex(VIDEO_PATH_PATTERN)),
  z
    .string()
    .trim()
    .max(2048)
    .regex(/^https:\/\/(?:www\.)?(?:youtube\.com|youtu\.be|player\.vimeo\.com|vimeo\.com)\/[^\s]+$/i, {
      message: "Seuls les liens YouTube et Vimeo sont acceptés.",
    }),
]);

export const icon = z.enum(ICON_NAMES);
export const status = z.enum(PUBLICATION_STATUSES);
export const displayOrder = z.coerce.number().int().min(0).max(10_000);

/** Liste de textes courts (objectifs, compétences…), sans élément vide. */
export const stringList = (maxItems: number, maxLength = 300) => z.array(requiredText(maxLength)).max(maxItems);

/** Date « AAAA-MM-JJ » ou date-heure ISO 8601, convertie en Date. */
export const dateTime = z.iso
  .datetime({ offset: true })
  .or(z.iso.date())
  .transform((value) => new Date(value));

/** Une valeur vide (`""`) devient `null` : un champ facultatif effacé dans un formulaire. */
export const nullable = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? null : value), schema.nullable());

export const uuid = z.uuid();

export const email = z.string().trim().max(254).pipe(z.email());

/** Page demandée d'une liste paginée (`?page=&pageSize=`). */
export const pageRequestSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

/** Booléen d'une chaîne de requête : « true » / « 1 ». */
export const queryBoolean = z
  .enum(["true", "false", "1", "0"])
  .optional()
  .transform((value) => value === "true" || value === "1");
