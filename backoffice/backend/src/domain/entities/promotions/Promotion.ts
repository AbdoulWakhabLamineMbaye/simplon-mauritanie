import type { ContentItem } from "../shared/Publication.js";

/** Pop-up affiché à l'arrivée sur l'accueil, ou diapositive du diaporama de l'accueil. */
export const PROMOTION_KINDS = ["popup", "slide"] as const;

export type PromotionKind = (typeof PROMOTION_KINDS)[number];

/** Fréquence d'affichage d'un pop-up pour un même visiteur. */
export const PROMOTION_FREQUENCIES = ["always", "session", "daily", "once"] as const;

export type PromotionFrequency = (typeof PROMOTION_FREQUENCIES)[number];

export interface PromotionFields {
  title: string;
  kind: PromotionKind;
  imageUrl: string | null;
  /** Variante portrait pour mobile ; à défaut, l'image principale est utilisée. */
  mobileImageUrl: string | null;
  imageAlt: string;
  headline: string;
  text: string;
  ctaLabel: string;
  ctaUrl: string | null;
  /** Vidéo facultative d'une diapositive : fichier envoyé ou lien YouTube / Vimeo. */
  videoUrl: string | null;
  /** Fenêtre de diffusion ; sans date, la diffusion n'est pas limitée de ce côté. */
  startsAt: Date | null;
  endsAt: Date | null;
  /** Compte à rebours facultatif (ouverture des candidatures…). */
  countdownTo: Date | null;
  countdownLabel: string;
  frequency: PromotionFrequency;
  /** Délai avant l'ouverture du pop-up, en secondes. */
  delaySeconds: number;
  /** Durée d'affichage d'une diapositive, en secondes. */
  durationSeconds: number;
  displayOrder: number;
}

export type Promotion = ContentItem<PromotionFields>;

/** Vrai si la promotion est publiée et dans sa fenêtre de diffusion. */
export function isPromotionLive(promotion: Pick<Promotion, "status" | "startsAt" | "endsAt">, now: Date): boolean {
  if (promotion.status !== "published") return false;
  if (promotion.startsAt && now < promotion.startsAt) return false;
  if (promotion.endsAt && now > promotion.endsAt) return false;
  return true;
}
