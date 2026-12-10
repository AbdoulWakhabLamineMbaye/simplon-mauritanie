import { useId, useState } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { CarouselNav } from "@/components/shared/CarouselNav";
import { Container } from "@/components/shared/layout";
import { Icon } from "@/components/shared/Icon";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { filled, type Card, type Heading } from "@/lib/content";

export type MissionsContent = Heading & { items?: Card[] };

/**
 * La Fabrique › « Nos missions » (section « Nos valeurs » du back-office) : cartes icône, titre et texte dans
 * un carrousel, flèches en haut à droite. Trois cartes visibles sur grand écran.
 */
export function MissionsSection({ missions }: { missions: MissionsContent | undefined }) {
  const [api, setApi] = useState<CarouselApi>();
  const id = useId();
  const items = (missions?.items ?? []).filter((item) => filled(item.title));
  if (!missions || !filled(missions.title) || items.length === 0) return null;

  return (
    <section aria-labelledby={`${id}-titre`} className="py-4 lg:py-6">
      <Container>
        <div className="overflow-hidden rounded-[2rem] bg-ice px-5 py-10 sm:px-10 lg:py-12 dark:bg-card">
          {/* Sur grand écran, titre sur une ligne à côté des flèches (il passe à la ligne s'il est trop long). */}
          <div className="flex flex-wrap items-end justify-between gap-8 xl:flex-nowrap">
            <AccentHeading
              heading={missions}
              id={`${id}-titre`}
              className="min-w-0 max-w-none"
              titleClassName="lg:text-4xl"
            />
            <CarouselNav api={api} label="missions" className="hidden sm:flex" />
          </div>

          <Carousel
            setApi={setApi}
            opts={{ align: "start", containScroll: "trimSnaps", slidesToScroll: "auto" }}
            aria-label={missions.title}
            className="mt-8"
          >
            <CarouselContent className="-ml-6 py-4">
              {items.map((item, index) => (
                <CarouselItem
                  key={`${item.title}-${index}`}
                  className="basis-[85%] pl-6 sm:basis-1/2 lg:basis-1/3"
                >
                  <article className="flex h-full flex-col rounded-2xl bg-card p-6 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.45)] ring-1 ring-border/60 transition duration-300 hover:-translate-y-1 dark:bg-background">
                    <div className="flex items-center gap-4">
                      <Icon name={item.icon} className="size-9 shrink-0 text-brand-accent" />
                      <h3 className="text-xl font-bold text-brand-blue dark:text-foreground">
                        {item.title}
                      </h3>
                    </div>
                    {filled(item.text) && (
                      <p className="mt-5 leading-7 text-muted-foreground">{item.text}</p>
                    )}
                    <div aria-hidden="true" className="mt-auto border-b border-border pt-6" />
                  </article>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          <CarouselNav api={api} label="missions" className="mt-6 sm:hidden" />
        </div>
      </Container>
    </section>
  );
}
