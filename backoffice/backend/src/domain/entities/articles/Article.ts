import type { SluggedContentItem } from "../shared/Publication.js";
import type { RichBlock } from "../shared/RichBlock.js";

export const MAX_ARTICLE_PHOTOS = 12;

/** Actualité du blog : événement, annonce, retour sur une cérémonie… */
export interface ArticleFields {
  title: string;
  subtitle: string;
  /** Résumé affiché sur la carte et dans les aperçus de partage. */
  excerpt: string;
  /** Corps de l'article : une suite de paragraphes et de listes, sans HTML saisi. */
  content: RichBlock[];
  coverImageUrl: string | null;
  gallery: string[];
  /** Rubrique libre : « Événement », « Partenariat »… */
  category: string;
  /** Lien « Voir plus » facultatif, en fin d'article. */
  linkUrl: string | null;
  linkLabel: string;
}

export type Article = SluggedContentItem<ArticleFields>;
