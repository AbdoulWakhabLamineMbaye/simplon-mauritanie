import type { ContentItem } from "../shared/Publication.js";

export const MAX_ALBUM_PHOTOS = 60;

/** Album de la galerie : des photos regroupées sous un titre (cérémonie, hackathon, visite…). */
export interface AlbumFields {
  title: string;
  description: string;
  /** Rubrique de la galerie, utilisée comme filtre : « Cérémonies », « Ateliers »… */
  category: string;
  /** Chemins des photos, dans l'ordre d'affichage ; la première sert de couverture. */
  photos: string[];
  takenOn: Date | null;
  displayOrder: number;
}

export type Album = ContentItem<AlbumFields>;
