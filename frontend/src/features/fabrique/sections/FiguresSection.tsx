import { FileDown } from "lucide-react";
import { useId } from "react";

import { CountUp } from "@/components/shared/blocks";
import { Icon } from "@/components/shared/Icon";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { CtaButton } from "@/components/shared/SmartLink";
import { filled, type Cta, type Figure, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

import { FIGURE_CARDS } from "../figures";

export type FiguresContent = Heading &
  Cta & {
    /** Mot ou groupe de mots du titre souligné en rouge (« en chiffres »). */
    highlight?: string | undefined;
    figures?: Figure[];
    imageUrl?: string | undefined;
    reportTitle?: string | undefined;
    reportUrl?: string | undefined;
    reportLabel?: string | undefined;
    /** Phrase sous la mosaïque, à côté du bouton. */
    closing?: string | undefined;
  };

/** Titre avec le passage mis en valeur souligné en rouge. */
function HighlightedTitle({ title, highlight }: { title: string; highlight?: string | undefined }) {
  if (!filled(highlight) || !title.includes(highlight)) return <>{title}</>;
  const [before, ...rest] = title.split(highlight);
  return (
    <>
      {before}
      <span className="underline decoration-brand-accent decoration-4 underline-offset-8">
        {highlight}
      </span>
      {rest.join(highlight)}
    </>
  );
}

// Mosaïque de la maquette, sur quatre colonnes : photo, chiffre large sur fond bleu léger, chiffre rose, puis
// trois chiffres et la carte du rapport. Les chiffres roses ont leur valeur en rouge.
type Tone = "blue" | "pink" | "white";
const LAYOUT: readonly { wide: boolean; tone: Tone }[] = [
  { wide: true, tone: "blue" },
  { wide: false, tone: "pink" },
  { wide: false, tone: "white" },
  { wide: false, tone: "pink" },
  { wide: false, tone: "white" },
];

const CARD_TONES: Record<Tone, string> = {
  blue: "bg-brand-blue/10 dark:bg-brand-blue/40",
  pink: "bg-brand-accent-soft dark:bg-brand-accent/15",
  white: "bg-card shadow-[0_18px_40px_-32px_rgba(0,0,0,0.45)] ring-1 ring-border/60",
};

/**
 * La Fabrique › « Notre impact en chiffres » (Pages › La Fabrique › Chiffres clés), d'après la maquette :
 * titre au passage souligné, mosaïque (photo, 5 premiers chiffres avec icône, carte rouge « rapport d'impact »
 * avec son bouton de téléchargement), puis une phrase et un bouton. Les chiffres suivants deviennent les
 * jauges du bloc « Notre Fabrique ».
 */
export function FiguresSection({ figures }: { figures: FiguresContent | undefined }) {
  const id = useId();
  const cards = (figures?.figures ?? []).slice(0, FIGURE_CARDS);
  if (!figures || !filled(figures.title) || cards.length === 0) return null;
  const hasReport = filled(figures.reportTitle) || filled(figures.reportUrl);

  return (
    <Section tone="muted" labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <h2
        id={`${id}-titre`}
        className="font-heading text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl dark:text-foreground"
      >
        <HighlightedTitle title={figures.title} highlight={figures.highlight} />
      </h2>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        <li className="sm:col-span-2 lg:col-span-1">
          <MediaImage
            src={figures.imageUrl}
            alt=""
            className="aspect-[16/10] w-full rounded-3xl lg:aspect-auto lg:h-full"
          />
        </li>
        {cards.map((figure, index) => {
          const { wide, tone } = LAYOUT[index] ?? LAYOUT[2]!;
          const pink = tone === "pink";
          return (
            <li
              key={`${figure.label}-${index}`}
              className={cn(
                "flex min-h-44 flex-col rounded-3xl p-6",
                wide && "lg:col-span-2",
                CARD_TONES[tone],
              )}
            >
              <Icon
                name={figure.icon}
                className={cn(
                  "size-6",
                  pink ? "text-brand-accent" : "text-brand-blue dark:text-foreground",
                )}
              />
              <p
                className={cn(
                  "mt-auto pt-6 font-heading text-4xl font-extrabold tracking-tight",
                  pink ? "text-brand-accent" : "text-brand-blue dark:text-foreground",
                )}
              >
                {filled(figure.prefix) && <>{figure.prefix.trim()} </>}
                <CountUp value={figure.value} />
                {filled(figure.suffix) && <> {figure.suffix.trim()}</>}
              </p>
              <p
                className={cn(
                  "mt-1 text-sm leading-5",
                  pink ? "text-brand-accent" : "text-muted-foreground",
                )}
              >
                {figure.label}
              </p>
            </li>
          );
        })}
        {hasReport && (
          <li className="flex min-h-44 flex-col justify-between gap-6 rounded-3xl bg-brand-accent p-6 text-white shadow-[0_24px_50px_-30px_rgba(228,0,70,0.8)] sm:col-span-2 lg:col-span-1">
            {filled(figures.reportTitle) && (
              <p className="font-heading text-2xl font-extrabold leading-tight">
                {figures.reportTitle}
              </p>
            )}
            {filled(figures.reportUrl) && (
              <a
                href={figures.reportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-sm font-bold text-brand-blue transition hover:bg-brand-blue hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-accent"
              >
                {filled(figures.reportLabel) ? figures.reportLabel : "Télécharger le rapport"}
                <FileDown aria-hidden="true" className="size-5 shrink-0" />
                <span className="sr-only"> (PDF, nouvel onglet)</span>
              </a>
            )}
          </li>
        )}
      </ul>

      {(filled(figures.closing) || filled(figures.ctaLabel)) && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
          {filled(figures.closing) && (
            <p className="max-w-md text-sm leading-6 text-muted-foreground">{figures.closing}</p>
          )}
          <CtaButton
            label={figures.ctaLabel}
            href={figures.ctaUrl}
            className="h-11 rounded-full bg-brand-blue px-6 text-sm text-white shadow-none hover:bg-brand-accent"
          />
        </div>
      )}
    </Section>
  );
}
