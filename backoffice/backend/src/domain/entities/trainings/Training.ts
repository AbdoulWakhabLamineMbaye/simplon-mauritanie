import type { IconName } from "../shared/icons.js";
import type { SluggedContentItem } from "../shared/Publication.js";
import type { RichBlock } from "../shared/RichBlock.js";

export const TRAINING_FORMATS = ["onsite", "hybrid", "online"] as const;

/** Présentiel, hybride ou à distance. */
export type TrainingFormat = (typeof TRAINING_FORMATS)[number];

export const MAX_TRAINING_LIST_ITEMS = 15;

/** Champs d'une formation, saisis dans le back-office. */
export interface TrainingFields {
  title: string;
  /** Catégorie (filtre de la page « Formations ») ; `null` si elle a été supprimée. */
  categoryId: string | null;
  /** Badge affiché sur la carte : « Certifiante », « Gratuite »… */
  tag: string;
  /** Texte court de la carte. */
  summary: string;
  /** Présentation détaillée de la page de la formation. */
  content: RichBlock[];
  icon: IconName | null;
  imageUrl: string | null;
  /** Durée lisible : « 7 mois », « 12 semaines »… */
  duration: string;
  format: TrainingFormat;
  location: string;
  /** Compétences visées, une par élément. */
  skills: string[];
  /** Débouchés professionnels, un par élément. */
  careers: string[];
  prerequisites: string[];
  /** Candidature sur un site externe. Vide : le site propose son propre formulaire de candidature. */
  applyUrl: string | null;
  /** Mise en avant sur la page d'accueil. */
  isFeatured: boolean;
  /** Rang d'affichage : le plus petit apparaît en premier. */
  displayOrder: number;
}

export type Training = SluggedContentItem<TrainingFields>;
