import type { ContentItem } from "../shared/Publication.js";

/** Témoignage d'un·e apprenant·e, d'un·e alumni ou d'un partenaire. */
export interface TestimonialFields {
  fullName: string;
  /** Fonction ou promotion : « Développeuse web, promo 2025 ». */
  position: string;
  quote: string;
  photoUrl: string | null;
  /** Vidéo YouTube ou Vimeo facultative. */
  videoUrl: string | null;
  displayOrder: number;
}

export type Testimonial = ContentItem<TestimonialFields>;
