import { useEffect, useId, useState } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { CarouselNav } from "@/components/shared/CarouselNav";
import { Section } from "@/components/shared/layout";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import type { Partner, PartnerCategory } from "@/lib/api/types";
import { filled, type Heading } from "@/lib/content";
import { PARTNER_CATEGORY_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface PartnerGroup {
  category: PartnerCategory;
  title: string;
  text?: string | undefined;
}

export type PartnersContent = Heading & { groups?: PartnerGroup[] };

/** Logos par diapositive (deux lignes de deux). */
const LOGOS_PER_SLIDE = 4;

/** Délai entre deux diapositives de logos. */
const SLIDE_DELAY_MS = 4000;

/**
 * Familles à afficher : celles du back-office, sinon (section pas encore mise à jour) une par catégorie qui a
 * des partenaires, titrée par le nom de la catégorie.
 */
function partnerGroups(content: PartnersContent | undefined, partners: Partner[]): PartnerGroup[] {
  const groups = (content?.groups ?? []).filter((group) => filled(group.title));
  if (groups.length > 0) return groups;
  // Même ordre qu'avant la refonte (recruteurs, pédagogiques, impact social, financeurs, institutionnels).
  const categories = (Object.keys(PARTNER_CATEGORY_LABELS) as PartnerCategory[]).filter(
    (category) => partners.some((partner) => partner.category === category),
  );
  return categories.map((category) => ({ category, title: PARTNER_CATEGORY_LABELS[category] }));
}

/**
 * Partenariats › « Nos partenaires » : en-tête centré souligné, puis un bloc par famille, logos en diaporama
 * (quatre à la fois, défilement automatique) d'un côté, titre et texte de l'autre (côtés alternés).
 */
export function PartnersSection({
  content,
  partners,
}: {
  content: PartnersContent | undefined;
  partners: Partner[];
}) {
  const id = useId();
  if (!content || !filled(content.title)) return null;
  const groups = partnerGroups(content, partners);

  return (
    <Section labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <AccentHeading heading={content} id={`${id}-titre`} align="center" underline />
      <div className="mt-14 space-y-16 lg:space-y-20">
        {groups.map((group, index) => (
          <div
            key={`${group.category}-${index}`}
            className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
          >
            <LogoSlides
              label={group.title}
              partners={partners.filter((partner) => partner.category === group.category)}
              className={cn(index % 2 === 1 && "lg:order-last")}
            />
            <div className="max-w-xl">
              <h3 className="text-2xl font-semibold leading-snug text-primary dark:text-foreground">
                {group.title}
              </h3>
              {filled(group.text) && (
                <p className="mt-4 leading-7 text-muted-foreground">{group.text}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/**
 * Logos d'une famille en diaporama : quatre par diapositive (deux lignes de deux). Avec plusieurs
 * diapositives, des flèches permettent de naviguer, et il avance seul toutes les 4 secondes (sauf si
 * l'utilisateur réduit les animations), en pause sous la souris ou quand le clavier est dedans. Rien sans
 * partenaire.
 */
function LogoSlides({
  partners,
  label,
  className,
}: {
  partners: Partner[];
  label: string;
  className?: string;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [paused, setPaused] = useState(false);
  const slides = Array.from({ length: Math.ceil(partners.length / LOGOS_PER_SLIDE) }, (_, index) =>
    partners.slice(index * LOGOS_PER_SLIDE, (index + 1) * LOGOS_PER_SLIDE),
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
      className={cn("mx-auto w-full max-w-md", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Carousel setApi={setApi} opts={{ loop: moving }} aria-label={label}>
        <CarouselContent>
          {slides.map((slide, index) => (
            <CarouselItem key={slide[0]!.id} aria-label={`Logos ${index + 1} sur ${slides.length}`}>
              <ul className="grid grid-cols-2 gap-4">
                {slide.map((partner) => (
                  <li key={partner.id} className="flex h-32 items-center justify-center p-4">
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
