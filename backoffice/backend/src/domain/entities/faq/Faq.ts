import type { ContentItem } from "../shared/Publication.js";

/** Page ou rubrique où s'affiche la question. */
export const FAQ_SCOPES = ["general", "trainings", "intakes", "solutions", "partnerships"] as const;

export type FaqScope = (typeof FAQ_SCOPES)[number];

export interface FaqFields {
  question: string;
  answer: string;
  scope: FaqScope;
  displayOrder: number;
}

export type Faq = ContentItem<FaqFields>;
