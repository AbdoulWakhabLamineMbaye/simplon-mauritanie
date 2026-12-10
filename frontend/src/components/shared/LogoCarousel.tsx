import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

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

// Classes écrites en entier : Tailwind ne génère que celles qu'il trouve telles quelles dans le code.
const LINES = {
  base: { right: "border-r", noRight: "border-r-0", bottom: "border-b", noBottom: "border-b-0" },
  sm: {
    right: "sm:border-r",
    noRight: "sm:border-r-0",
    bottom: "sm:border-b",
    noBottom: "sm:border-b-0",
  },
} as const;

/**
 * Traits fins rouges entre les logos d'une grille de `columns` colonnes : à droite de chaque logo sauf en fin
 * de ligne, en dessous sauf sur la dernière ligne.
 */
function separators(
  index: number,
  count: number,
  columns: number,
  lines: (typeof LINES)["base" | "sm"],
) {
  const endOfRow = index % columns === columns - 1 || index === count - 1;
  const lastRow = index >= count - (count % columns || columns);
  return cn(endOfRow ? lines.noRight : lines.right, lastRow ? lines.noBottom : lines.bottom);
}

/**
 * Logos de partenaires en diaporama (Partenariats, accueil) : `perSlide` logos par diapositive, sur
 * `columns` colonnes, séparés par des traits fins rouges. Avec plusieurs diapositives, il avance seul toutes
 * les 4 secondes, en pause sous la souris ou quand le clavier est dedans. Pas de flèches : si l'utilisateur
 * réduit les animations, rien ne défile et tous les logos s'affichent d'un coup. Rien sans partenaire.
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
  // Bouton pause, comme la bannière et les témoignages : sur écran tactile, ni survol ni focus n'arrêtent
  // le défilement.
  const [stopped, setStopped] = useState(false);
  // Animations réduites : pas de défilement, donc une seule grille avec tous les logos (lu après le rendu
  // serveur, qui ne connaît pas ce réglage).
  const [still, setStill] = useState(false);
  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const slides = still
    ? [partners]
    : Array.from({ length: Math.ceil(partners.length / perSlide) }, (_, index) =>
        partners.slice(index * perSlide, (index + 1) * perSlide),
      );
  const moving = slides.length > 1;

  useEffect(() => {
    if (!api || !moving || paused || stopped || still) return;
    const timer = window.setInterval(() => api.scrollNext(), SLIDE_DELAY_MS);
    return () => window.clearInterval(timer);
  }, [api, moving, paused, stopped, still]);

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
                className={cn("grid", columns === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2")}
              >
                {slide.map((partner, position) => (
                  <li
                    key={partner.id}
                    className={cn(
                      "flex items-center justify-center border-brand-accent/40 p-4",
                      columns === 3 ? "h-28" : "h-32",
                      // Sur mobile, deux colonnes ; à partir de « sm », `columns` colonnes.
                      separators(position, slide.length, 2, LINES.base),
                      columns === 3 && separators(position, slide.length, 3, LINES.sm),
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
      {moving && (
        <button
          type="button"
          onClick={() => setStopped((value) => !value)}
          aria-label={
            stopped
              ? `Reprendre le défilement des logos « ${label} »`
              : `Mettre le défilement des logos « ${label} » en pause`
          }
          className="mx-auto mt-4 flex size-9 items-center justify-center rounded-full text-muted-foreground ring-1 ring-border transition hover:text-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
        >
          {stopped ? (
            <Play aria-hidden="true" className="size-4 fill-current" />
          ) : (
            <Pause aria-hidden="true" className="size-4 fill-current" />
          )}
        </button>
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
