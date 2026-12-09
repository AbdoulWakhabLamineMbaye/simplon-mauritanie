import { Link } from "@tanstack/react-router";
import { useId, useState } from "react";

import { CarouselNav } from "@/components/shared/CarouselNav";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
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
 * Accueil › « Actualités » (Pages › Accueil › Actualités) : titre et bouton « Voir plus » à gauche, flèches à
 * droite, puis les dernières actualités en carrousel (photo, carte avec la catégorie en étiquette et le titre).
 */
export function NewsSection({ page, articles }: { page: PublicPage | null; articles: Article[] }) {
  const heading = sectionOf<Heading & Cta>(page, "news");
  const [api, setApi] = useState<CarouselApi>();
  const id = useId();
  if (!heading || !filled(heading.title) || articles.length === 0) return null;

  return (
    <Section tone="muted" labelledBy={`${id}-titre`} className="overflow-hidden py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2
            id={`${id}-titre`}
            className="font-heading text-3xl font-extrabold tracking-tight text-primary sm:text-4xl dark:text-foreground"
          >
            {heading.title}
          </h2>
          <CtaButton
            label={heading.ctaLabel}
            href={heading.ctaUrl}
            className="mt-5 h-11 rounded-full px-6 text-sm"
          />
        </div>
        <CarouselNav api={api} label="actualités" />
      </div>

      <Carousel
        setApi={setApi}
        opts={{ align: "start", containScroll: "trimSnaps" }}
        aria-label={heading.title}
        className="mt-10"
      >
        <CarouselContent className="-ml-6 py-4">
          {articles.slice(0, MAX_ARTICLES).map((article) => (
            <CarouselItem key={article.id} className="basis-[88%] pl-6 md:basis-1/2">
              <ArticleTile article={article} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </Section>
  );
}

function ArticleTile({ article }: { article: Article }) {
  return (
    <article className="group/news relative pb-16">
      <MediaImage
        src={article.coverImageUrl}
        alt=""
        className="aspect-[16/10] w-full rounded-3xl shadow-[0_24px_50px_-30px_rgba(0,0,0,0.5)]"
      />
      <div className="absolute inset-x-5 bottom-0 rounded-2xl bg-card p-5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.45)] transition duration-300 group-hover/news:-translate-y-1 dark:bg-background">
        {filled(article.category) && (
          <span className="inline-block rounded-md bg-brand-accent-soft px-2.5 py-1 text-xs font-bold text-brand-accent dark:bg-brand-accent/15">
            #{article.category}
          </span>
        )}
        <h3 className="mt-3 line-clamp-3 font-bold leading-snug text-primary dark:text-foreground">
          <Link
            to="/actualites/$slug"
            params={{ slug: article.slug }}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-brand-accent"
          >
            {article.title}
          </Link>
        </h3>
      </div>
    </article>
  );
}
