import { useId } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { CountUp } from "@/components/shared/blocks";
import { Icon } from "@/components/shared/Icon";
import { Section } from "@/components/shared/layout";
import { filled, type Figure, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

import { FIGURE_CARDS, gaugeWidth } from "../figures";

/**
 * La Fabrique › « Nos chiffres » : titre souligné de rouge, introduction, puis des cartes en mosaïque (deux
 * par ligne, larges et étroites en alternance ; une sur deux en rose) avec icône, valeur, libellé et jauge.
 */
export function FiguresSection({
  figures,
}: {
  figures: (Heading & { figures?: Figure[] }) | undefined;
}) {
  const id = useId();
  const cards = (figures?.figures ?? []).slice(0, FIGURE_CARDS);
  if (!figures || !filled(figures.title) || cards.length === 0) return null;

  return (
    <Section labelledBy={`${id}-titre`} className="py-10 lg:py-14">
      <AccentHeading heading={figures} id={`${id}-titre`} underline />

      <ul className="mt-10 grid gap-6 md:grid-cols-12">
        {cards.map((figure, index) => {
          // Lignes alternées : étroite + large, puis large + étroite ; les cartes larges sont roses.
          const wide = index % 4 === 1 || index % 4 === 2;
          const width = gaugeWidth(figure);
          return (
            <li
              key={`${figure.label}-${index}`}
              className={cn(
                "flex flex-col rounded-3xl p-6 shadow-[0_24px_50px_-34px_rgba(0,0,0,0.5)] ring-1 sm:p-8",
                wide
                  ? "bg-brand-accent-soft ring-brand-accent/10 md:col-span-7 dark:bg-brand-accent/15"
                  : "bg-card ring-border md:col-span-5",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-11 items-center justify-center rounded-xl",
                  wide ? "bg-white text-brand-accent" : "bg-brand-accent text-white",
                )}
              >
                <Icon name={figure.icon} className="size-5" />
              </span>
              <p
                className={cn(
                  "mt-6 font-heading text-5xl font-extrabold tracking-tight sm:text-6xl",
                  wide ? "text-brand-accent" : "text-primary dark:text-foreground",
                )}
              >
                <CountUp value={figure.value} />
                {figure.suffix}
              </p>
              <p className="mt-2 font-semibold text-primary dark:text-foreground">{figure.label}</p>
              {width !== null && (
                <div aria-hidden="true" className="mt-6 h-1.5 rounded-full bg-brand-accent/15">
                  <div
                    className="h-full rounded-full bg-brand-accent"
                    style={{ width: `${width}%` }}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
