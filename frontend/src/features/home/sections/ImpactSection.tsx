import { FileDown } from "lucide-react";
import { useId } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import type { PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Figure, type Heading } from "@/lib/content";

export type ImpactContent = Heading & {
  figures?: Figure[];
  imageUrl?: string | undefined;
  reportTitle?: string | undefined;
  reportImageUrl?: string | undefined;
  reportUrl?: string | undefined;
  reportLabel?: string | undefined;
};

/** Part d'une jauge : seuls les pourcentages en ont une. */
function gauge(figure: Figure): number | null {
  return figure.suffix?.trim() === "%" ? Math.max(0, Math.min(100, figure.value)) : null;
}

/**
 * Accueil › « Notre impact » (Pages › Accueil › Notre impact) : texte, chiffres en pourcentage en jauges et
 * bouton de téléchargement du rapport à gauche ; photo et carte du rapport à droite.
 */
export function ImpactSection({ page }: { page: PublicPage | null }) {
  const impact = sectionOf<ImpactContent>(page, "impact");
  const id = useId();
  if (!impact || !filled(impact.title)) return null;
  const gauges = (impact.figures ?? []).filter((figure) => gauge(figure) !== null);
  const hasVisual = filled(impact.imageUrl) || filled(impact.reportTitle);

  return (
    <Section labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <AccentHeading heading={impact} id={`${id}-titre`} />
          {gauges.length > 0 && (
            <ul className="mt-8 space-y-5 rounded-2xl bg-card p-6 shadow-[0_18px_40px_-30px_rgba(0,0,0,0.45)] ring-1 ring-border/60 dark:bg-background">
              {gauges.map((figure, index) => (
                <li key={`${figure.label}-${index}`}>
                  <div className="flex items-baseline justify-between gap-4 text-sm font-semibold text-primary dark:text-foreground">
                    <span>{figure.label}</span>
                    <span>
                      {figure.value}
                      {figure.suffix}
                    </span>
                  </div>
                  <div aria-hidden="true" className="mt-2 h-2 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand-accent"
                      style={{ width: `${gauge(figure)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {filled(impact.reportUrl) && (
            <a
              href={impact.reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-brand-accent px-7 font-bold text-white shadow-[0_12px_30px_-12px_rgba(228,1,70,0.6)] transition duration-300 hover:-translate-y-0.5 hover:bg-brand-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
            >
              {filled(impact.reportLabel) ? impact.reportLabel : "Télécharger le rapport"}
              <FileDown aria-hidden="true" className="size-5" />
              <span className="sr-only"> (PDF, nouvel onglet)</span>
            </a>
          )}
        </div>

        {hasVisual && (
          <div className="relative isolate grid items-center gap-5 sm:grid-cols-2">
            <span
              aria-hidden="true"
              className="absolute -left-6 -top-6 -z-10 size-32 rounded-full bg-brand-green-soft"
            />
            <MediaImage
              src={impact.imageUrl}
              alt=""
              className="aspect-[3/4] w-full rounded-3xl shadow-[0_24px_50px_-30px_rgba(0,0,0,0.5)]"
            />
            {filled(impact.reportTitle) && (
              <div className="rounded-3xl bg-brand-accent-soft p-6 text-center shadow-[0_24px_50px_-30px_rgba(0,0,0,0.45)] dark:bg-brand-accent/15">
                <p className="font-heading text-xl font-extrabold text-primary dark:text-foreground">
                  {impact.reportTitle}
                </p>
                <MediaImage
                  src={impact.reportImageUrl}
                  alt=""
                  className="mt-4 aspect-[4/3] w-full rounded-xl object-contain"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </Section>
  );
}
