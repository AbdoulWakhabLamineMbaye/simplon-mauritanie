import { useId } from "react";

import { Icon } from "@/components/shared/Icon";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import { filled, type Card, type Heading } from "@/lib/content";

import { SOLUTIONS_TITLE } from "../style";
import { ShowcasePhoto } from "./ShowcasePhoto";

export type SimpliaContent = Heading & {
  imageUrl?: string | undefined;
  logoUrl?: string | undefined;
  logoCaption?: string | undefined;
  linkLabel?: string | undefined;
  linkUrl?: string | undefined;
  cards?: Card[];
};

/**
 * Nos solutions › Simpl'IA (section « business ») sur fond bleu glacier : texte et bouton à gauche, photo et
 * vignette du logo à droite, puis les cartes (icône, titre, texte). Au survol d'une carte, le fond rouge
 * de la charte monte depuis le bas et les textes passent en blanc.
 */
export function SimpliaSection({ simplia }: { simplia: SimpliaContent | undefined }) {
  const id = useId();
  if (!simplia || !filled(simplia.title)) return null;
  const cards = (simplia.cards ?? []).filter((card) => filled(card.title));

  return (
    <Section tone="muted" labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div>
          <SectionHeading
            heading={simplia}
            id={`${id}-titre`}
            variant="display"
            titleClassName={SOLUTIONS_TITLE}
          />
          <CtaButton
            label={simplia.linkLabel}
            href={simplia.linkUrl}
            className="mt-8 rounded-full px-7"
          />
        </div>
        <ShowcasePhoto
          imageUrl={simplia.imageUrl}
          logoUrl={simplia.logoUrl}
          logoAlt={simplia.eyebrow || simplia.title}
          caption={simplia.logoCaption}
          side="right"
          tone="green"
          className="mx-auto w-full max-w-md lg:max-w-none"
        />
      </div>

      {cards.length > 0 && (
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {cards.map((card, index) => (
            <li
              key={`${card.title}-${index}`}
              className="group/card relative isolate flex flex-col items-center overflow-hidden rounded-3xl bg-card px-6 py-8 text-center shadow-[0_18px_40px_-28px_rgba(0,0,0,0.45)] transition duration-500 ease-out hover:-translate-y-2 hover:shadow-[0_28px_50px_-24px_rgba(228,0,70,0.55)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:bg-background"
            >
              {/* Fond rouge de la charte qui monte depuis le bas au survol. */}
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-brand-accent transition-transform duration-500 ease-out group-hover/card:scale-y-100 motion-reduce:transition-none"
              />
              <span
                aria-hidden="true"
                className="flex size-14 items-center justify-center rounded-full bg-brand-accent-soft text-brand-accent ring-4 ring-brand-accent-soft/60 transition duration-500 group-hover/card:scale-110 group-hover/card:bg-white group-hover/card:ring-white/30 motion-reduce:group-hover/card:scale-100"
              >
                <Icon name={card.icon} className="size-6" />
              </span>
              <h3 className="mt-5 font-bold text-brand-blue transition-colors duration-500 group-hover/card:text-white dark:text-foreground">
                {card.title}
              </h3>
              {filled(card.text) && (
                <p className="mt-3 leading-7 text-muted-foreground transition-colors duration-500 group-hover/card:text-white/90">
                  {card.text}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
