import type { FormValues } from "@/lib/fields";

/**
 * Protocole d'aperçu de section, miroir de `lib/preview.ts` côté site vitrine :
 * l'éditeur envoie sa saisie en cours à la route `/apercu-section`, qui la rend avec les
 * composants du site, sans rien enregistrer ni publier.
 */
export const SECTION_PREVIEW_MESSAGE = "smr-section-preview";

/** Envoyé par la route d'aperçu à l'éditeur dès qu'elle écoute : il peut alors envoyer la saisie. */
export const SECTION_PREVIEW_READY = "smr-section-preview-ready";

export interface SectionPreviewMessage {
  type: typeof SECTION_PREVIEW_MESSAGE;
  page: string;
  section: string;
  content: FormValues;
}

export function sectionPreviewMessage(
  page: string,
  section: string,
  content: FormValues,
): SectionPreviewMessage {
  return { type: SECTION_PREVIEW_MESSAGE, page, section, content };
}
