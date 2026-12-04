import { useState } from "react";

import { TrainingSpotlightCard } from "@/components/cards";
import { CarouselNav } from "@/components/shared/CarouselNav";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import type { PublicPage, Training } from "@/lib/api/types";
import { sectionOf, type Cta, type Heading } from "@/lib/content";

/** Nombre maximal de formations dans le carrousel de l'accueil. */
const MAX_TRAININGS = 12;

/**
 * Accueil › « Nos formations », juste sous la bannière : en-tête du back-office (Pages › Accueil › Formations)
 * avec les flèches à droite, puis un carrousel de cartes. Les formations « mises en avant » passent en premier.
 */
export function TrainingsSection({
  page,
  trainings,
}: {
  page: PublicPage | null;
  trainings: Training[];
}) {
  const heading = sectionOf<Heading & Cta>(page, "trainings");
  const [api, setApi] = useState<CarouselApi>();
  if (!heading || trainings.length === 0) return null;

  const ordered = [
    ...trainings.filter((training) => training.isFeatured),
    ...trainings.filter((training) => !training.isFeatured),
  ].slice(0, MAX_TRAININGS);

  return (
    <Section labelledBy="home-trainings-title" className="overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionHeading heading={heading} id="home-trainings-title" variant="display" />
        <CarouselNav api={api} label="formations" className="hidden sm:flex" />
      </div>

      <Carousel
        setApi={setApi}
        opts={{ align: "start", containScroll: "trimSnaps", slidesToScroll: "auto" }}
        aria-label="Formations"
        className="mt-12 lg:mt-16"
      >
        {/* Marges verticales : laissent voir l'ombre des cartes, coupée sinon par le carrousel. */}
        <CarouselContent className="-ml-6 py-4">
          {ordered.map((training) => (
            <CarouselItem key={training.id} className="basis-[80%] pl-6 sm:basis-1/2 lg:basis-1/3">
              <TrainingSpotlightCard training={training} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {/* Pas de bouton « Toutes les formations » (maquette) : le menu « Formations » y mène. Sur mobile, les
          flèches passent sous le carrousel. */}
      <CarouselNav api={api} label="formations" className="mt-8 sm:hidden" />
    </Section>
  );
}
