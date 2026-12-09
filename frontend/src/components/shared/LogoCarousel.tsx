import { useEffect, useState } from "react";

import { CarouselNav } from "@/components/shared/CarouselNav";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import type { Partner } from "@/lib/api/types";
import { cn } from "@/lib/utils";

/** Délai entre deux diapositives de logos. */
const SLIDE_DELAY_MS = 4000;

/**
 * Logos de partenaires en diaporama (Partenariats, accueil) : `perSlide` logos par diapositive, sur
 * `columns` colonnes. Avec plusieurs diapositives, des flèches permettent de naviguer, et il avance seul
 * toutes les 4 secondes (sauf si l'utilisateur réduit les animations), en pause sous la souris ou quand le
 * clavier est dedans. Rien sans partenaire.
 */
export function LogoCarousel({
  partners,
  label,
  perSlide,
  columns,
  className,
}: {
  partners: Partner[];
  /** Ce que montrent les logos, pour les lecteurs d'écran (« Nos partenaires »…). */
  label: string;
  perSlide: number;
  columns: 2 | 3;
  className?: string;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [paused, setPaused] = useState(false);
  const slides = Array.from({ length: Math.ceil(partners.length / perSlide) }, (_, index) =>
    partners.slice(index * perSlide, (index + 1) * perSlide),
  );
  const moving = slides.length > 1;

  useEffect(() => {
    if (!api || !moving || paused) return;
    // Comme le reste du site : pas de défilement automatique si l'utilisateur réduit les animations.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => api.scrollNext(), SLIDE_DELAY_MS);
    return () => window.clearInterval(timer);
  }, [api, moving, paused]);

  if (partners.length === 0) return <div className={className} />;

  return (
    <div
      className={cn("mx-auto w-full", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Carousel setApi={setApi} opts={{ loop: moving }} aria-label={label}>
        <CarouselContent>
          {slides.map((slide, index) => (
            <CarouselItem key={slide[0]!.id} aria-label={`Logos ${index + 1} sur ${slides.length}`}>
              <ul
                className={cn(
                  "grid gap-4",
                  columns === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2",
                )}
              >
                {slide.map((partner) => (
                  <li
                    key={partner.id}
                    className={cn(
                      "flex items-center justify-center p-4",
                      columns === 3 ? "h-28" : "h-32",
                    )}
                  >
                    <PartnerMark partner={partner} />
                  </li>
                ))}
              </ul>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      {/* Flèches : revenir sur un logo passé trop vite, ou voir la suite sans défilement automatique. */}
      {moving && (
        <CarouselNav api={api} label={`logos « ${label} »`} className="mt-4 justify-center" />
      )}
    </div>
  );
}

/** Logo d'un partenaire (son nom s'il n'a pas de logo), lien vers son site s'il en a un. */
function PartnerMark({ partner }: { partner: Partner }) {
  const mark = partner.logoUrl ? (
    <img
      src={partner.logoUrl}
      alt={partner.name}
      loading="lazy"
      className="max-h-16 w-auto max-w-full object-contain"
    />
  ) : (
    <span className="text-center font-heading font-bold text-primary dark:text-foreground">
      {partner.name}
    </span>
  );
  return partner.websiteUrl ? (
    <a
      href={partner.websiteUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={partner.name}
      className="flex items-center justify-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
    >
      {mark}
    </a>
  ) : (
    mark
  );
}
