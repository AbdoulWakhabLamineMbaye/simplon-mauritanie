import type { ContentItem } from "../shared/Publication.js";

/** Article de presse (revue de presse) : un média parle de Simplon Mauritanie. */
export interface PressArticleFields {
  title: string;
  /** Nom du média : « Le Calame », « Sahara Médias »… */
  outlet: string;
  url: string;
  excerpt: string;
  imageUrl: string | null;
  publishedOn: Date | null;
}

export type PressArticle = ContentItem<PressArticleFields>;
