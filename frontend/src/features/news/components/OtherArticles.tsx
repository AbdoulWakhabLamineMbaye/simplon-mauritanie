import { useId, useState } from "react";

import { ArticleSpotlightCard } from "@/components/cards";
import { CarouselNav } from "@/components/shared/CarouselNav";
import { Section } from "@/components/shared/layout";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import type { Article } from "@/lib/api/types";

/** Actualités proposées sous un article. */
const MAX_OTHERS = 9;

/**
 * Détail d'un article › « D'autres actualités » : les dernières actualités, sauf celle qu'on lit, en
 * diaporama de trois avec des flèches (même carte que la page Actualités). Rien s'il n'y en a pas d'autre.
 */
export function OtherArticles({ current, articles }: { current: Article; articles: Article[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const id = useId();
  const others = articles.filter((article) => article.id !== current.id).slice(0, MAX_OTHERS);
  if (others.length === 0) return null;

  return (
    <Section tone="muted" labelledBy={`${id}-titre`} className="overflow-hidden py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2
          id={`${id}-titre`}
          className="font-heading text-2xl font-extrabold tracking-tight text-brand-blue sm:text-3xl dark:text-foreground"
        >
          D’autres actualités
        </h2>
        <CarouselNav api={api} label="actualités" />
      </div>
      <Carousel
        setApi={setApi}
        opts={{ align: "start", containScroll: "trimSnaps", slidesToScroll: "auto" }}
        aria-label="Diaporama des autres actualités"
        className="mt-8"
      >
        <CarouselContent className="-ml-6 py-4">
          {others.map((article) => (
            <CarouselItem key={article.id} className="basis-[85%] pl-6 sm:basis-1/2 lg:basis-1/3">
              <ArticleSpotlightCard article={article} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </Section>
  );
}
