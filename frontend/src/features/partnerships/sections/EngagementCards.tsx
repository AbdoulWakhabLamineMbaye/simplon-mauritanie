import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useId } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { Icon } from "@/components/shared/Icon";
import { Section } from "@/components/shared/layout";
import { filled, type Card, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

import type { Engagement } from "../engagement";

export type EngagementContent = Heading & { cards?: Card[] };

/**
 * Partenariats › cartes d'engagement (« Engagement solidaire », « Créer une fabrique ») : titre centré, puis
 * des cartes icône, titre et texte, chacune avec « Faire une demande » vers la demande de partenariat dont
 * l'engagement est présélectionné (toute la carte est cliquable). Au survol, le fond rouge de la charte monte
 * depuis le bas et les textes passent en blanc. Fond bleu glacier ; `className` permet d'enchaîner deux blocs.
 */
export function EngagementCards({
  content,
  engagement,
  className,
}: {
  content: EngagementContent | undefined;
  engagement: Engagement;
  className?: string;
}) {
  const id = useId();
  const cards = (content?.cards ?? []).filter((card) => filled(card.title));
  if (!content || !filled(content.title) || cards.length === 0) return null;

  return (
    <Section tone="muted" labelledBy={`${id}-titre`} className={cn("py-12 lg:py-16", className)}>
      <AccentHeading heading={content} id={`${id}-titre`} align="center" />
      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {cards.map((card, index) => (
          <li
            key={`${card.title}-${index}`}
            className="group/card relative isolate flex flex-col items-center overflow-hidden rounded-3xl bg-card px-6 py-8 text-center shadow-[0_18px_40px_-28px_rgba(0,0,0,0.45)] transition duration-500 ease-out hover:-translate-y-2 hover:shadow-[0_28px_50px_-24px_rgba(228,0,70,0.55)] focus-within:-translate-y-2 focus-within:shadow-[0_28px_50px_-24px_rgba(228,0,70,0.55)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:bg-background"
          >
            {/* Fond rouge de la charte qui monte depuis le bas au survol (ou au focus clavier). */}
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-brand-accent transition-transform duration-500 ease-out group-hover/card:scale-y-100 group-focus-within/card:scale-y-100 motion-reduce:transition-none"
            />
            <span
              aria-hidden="true"
              className="flex size-14 items-center justify-center rounded-full bg-brand-accent-soft text-brand-accent ring-4 ring-brand-accent-soft/60 transition duration-500 group-hover/card:scale-110 group-hover/card:bg-white group-hover/card:ring-white/30 group-focus-within/card:bg-white group-focus-within/card:ring-white/30 motion-reduce:group-hover/card:scale-100"
            >
              <Icon name={card.icon} className="size-6" />
            </span>
            <h3 className="mt-5 font-bold text-brand-blue transition-colors duration-500 group-hover/card:text-white group-focus-within/card:text-white dark:text-foreground">
              {card.title}
            </h3>
            {filled(card.text) && (
              <p className="mt-3 leading-7 text-muted-foreground transition-colors duration-500 group-hover/card:text-white/90 group-focus-within/card:text-white/90">
                {card.text}
              </p>
            )}
            <Link
              to="/partenariats/demande"
              search={{ engagement }}
              // Le lien couvre toute la carte (after:inset-0) : on peut cliquer n'importe où dessus.
              className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-bold text-brand-accent transition-colors duration-500 after:absolute after:inset-0 focus-visible:outline-none group-hover/card:text-white group-focus-within/card:text-white group-focus-within/card:underline"
            >
              Faire une demande
              <span className="sr-only"> : {card.title}</span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-500 group-hover/card:translate-x-1.5"
              />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
