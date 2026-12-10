import { useId, useState } from "react";

import { ArticleSpotlightCard } from "@/components/cards";
import { CarouselNav } from "@/components/shared/CarouselNav";
import { Section } from "@/components/shared/layout";
import { CtaButton } from "@/components/shared/SmartLink";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import type { Article, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Cta, type Heading } from "@/lib/content";

/** Actualités proposées dans le carrousel. */
const MAX_ARTICLES = 8;

/**
 * Accueil › « Actualités » (Pages › Accueil › Actualités) : titre, puis flèches et bouton « Voir plus » côte à
 * côte, puis les dernières actualités en diaporama de trois (même carte que la page Actualités).
 */
export function NewsSection({ page, articles }: { page: PublicPage | null; articles: Article[] }) {
  const heading = sectionOf<Heading & Cta>(page, "news");
  const [api, setApi] = useState<CarouselApi>();
  const id = useId();
  if (!heading || !filled(heading.title) || articles.length === 0) return null;

  return (
    <Section
      tone="muted"
      labelledBy={`${id}-titre`}
      className="overflow-hidden pt-12 pb-4 lg:pt-16 lg:pb-8"
    >
      <h2
        id={`${id}-titre`}
        className="font-heading text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl dark:text-foreground"
      >
        {heading.title}
      </h2>
      {/* Flèches du diaporama d'abord, puis le bouton « Voir plus », sur une même ligne, plus près des cartes
          que du titre. */}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <CarouselNav api={api} label="actualités" />
        <CtaButton
          label={heading.ctaLabel}
          href={heading.ctaUrl}
          className="h-11 rounded-full px-6 text-sm"
        />
      </div>

      <Carousel
        setApi={setApi}
        opts={{ align: "start", containScroll: "trimSnaps", slidesToScroll: "auto" }}
        aria-label={heading.title}
        className="mt-1"
      >
        <CarouselContent className="-ml-6 pt-4 pb-12">
          {articles.slice(0, MAX_ARTICLES).map((article) => (
            <CarouselItem key={article.id} className="basis-[85%] pl-6 sm:basis-1/2 lg:basis-1/3">
              <ArticleSpotlightCard article={article} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </Section>
  );
}
