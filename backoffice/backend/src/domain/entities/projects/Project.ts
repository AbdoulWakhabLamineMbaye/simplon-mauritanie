import type { SluggedContentItem } from "../shared/Publication.js";

export const MAX_PROJECT_LIST_ITEMS = 15;
export const MAX_PROJECT_PHOTOS = 12;

/** Projet mené avec des partenaires (programme de formation financé, initiative à impact…). */
export interface ProjectFields {
  title: string;
  /** Texte court de la carte. */
  summary: string;
  /** Présentation détaillée, en paragraphes séparés par une ligne vide. */
  description: string;
  /** Un objectif par élément, dans l'ordre d'affichage. */
  objectives: string[];
  /** Un résultat par élément, dans l'ordre d'affichage. */
  results: string[];
  imageUrl: string | null;
  /** Photos facultatives, affichées en galerie sur la page du projet. */
  gallery: string[];
  /** Partenaires ou financeurs, en texte libre. */
  partnerNames: string;
  /** Période lisible : « 2025 – 2026 ». */
  period: string;
  location: string;
  isFeatured: boolean;
  displayOrder: number;
}

export type Project = SluggedContentItem<ProjectFields>;
