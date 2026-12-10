import { useEffect, useId, useState } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { Icon } from "@/components/shared/Icon";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { CtaButton } from "@/components/shared/SmartLink";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { filled, type Card, type Cta, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

export type NetworkContent = Heading &
  Cta & {
    imageUrl?: string | undefined;
    image2Url?: string | undefined;
    image3Url?: string | undefined;
    cards?: Card[];
  };

/**
 * Partenariats › « Rejoignez notre réseau d'entreprises » (section « Réseau d'entreprises ») : texte et cartes
 * à gauche (une carte visible, les autres défilent avec les points), trois photos à droite, puis le bouton.
 */
export function NetworkSection({ network }: { network: NetworkContent | undefined }) {
  const id = useId();
  if (!network || !filled(network.title)) return null;
  const cards = (network.cards ?? []).filter((card) => filled(card.title));

  return (
    <Section labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <AccentHeading heading={network} id={`${id}-titre`} underline />
          {cards.length > 0 && <CardsCarousel cards={cards} label={network.title} />}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <MediaImage
            src={network.imageUrl}
            alt=""
            className="col-span-2 aspect-[2/1] w-full rounded-2xl"
          />
          <MediaImage src={network.image2Url} alt="" className="aspect-[3/2] w-full rounded-2xl" />
          <MediaImage src={network.image3Url} alt="" className="aspect-[3/2] w-full rounded-2xl" />
        </div>
      </div>
      <CtaButton
        label={network.ctaLabel}
        href={network.ctaUrl}
        className="mt-10 rounded-full px-7"
      />
    </Section>
  );
}

/** Cartes du réseau : une à la fois, avec des points pour passer de l'une à l'autre. */
function CardsCarousel({ cards, label }: { cards: Card[]; label: string }) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    const update = () => setCurrent(api.selectedScrollSnap());
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  return (
    <div className="mt-8 max-w-md">
      <Carousel setApi={setApi} opts={{ loop: cards.length > 1 }} aria-label={label}>
        {/* Marges : laissent voir l'ombre des cartes, coupée sinon par le carrousel. */}
        <CarouselContent className="-ml-4 py-4">
          {cards.map((card, index) => (
            <CarouselItem key={`${card.title}-${index}`} className="pl-4">
              <article className="flex items-center gap-5 rounded-2xl bg-card p-5 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.45)] ring-1 ring-border/60 dark:bg-background">
                <span
                  aria-hidden="true"
                  className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-accent text-white"
                >
                  <Icon name={card.icon} className="size-6" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-brand-blue dark:text-foreground">
                    {card.title}
                  </h3>
                  {filled(card.text) && (
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{card.text}</p>
                  )}
                </div>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      {cards.length > 1 && (
        <div className="mt-1 flex">
          {cards.map((card, index) => (
            // Zone cliquable de 24 × 24 px au moins (WCAG 2.5.8) ; le point est dessiné à l'intérieur.
            <button
              key={`${card.title}-${index}`}
              type="button"
              aria-label={`Afficher la carte ${index + 1} : ${card.title}`}
              aria-current={index === current}
              onClick={() => api?.scrollTo(index)}
              className="group/dot flex min-h-6 min-w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "h-2 rounded-full transition-all",
                  index === current
                    ? "w-6 bg-brand-accent"
                    : "w-2 bg-border group-hover/dot:bg-brand-accent/50",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
