import type { ContentItem } from "../shared/Publication.js";

/** Familles de partenaires, telles que la page « Partenariats » les regroupe. */
export const PARTNER_CATEGORIES = ["recruiter", "pedagogical", "social_impact", "funder", "institutional"] as const;

export type PartnerCategory = (typeof PARTNER_CATEGORIES)[number];

export interface PartnerFields {
  name: string;
  logoUrl: string | null;
  websiteUrl: string | null;
  category: PartnerCategory;
  description: string;
  /** Affiché dans le bandeau des partenaires de la page d'accueil. */
  isFeatured: boolean;
  displayOrder: number;
}

export type Partner = ContentItem<PartnerFields>;
