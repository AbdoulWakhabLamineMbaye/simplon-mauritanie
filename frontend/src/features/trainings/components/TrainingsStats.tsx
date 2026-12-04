import { CountUp } from "@/components/shared/blocks";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import type { PublicPage } from "@/lib/api/types";
import { sectionOf, type Cta, type Figure, type Heading } from "@/lib/content";

/**
 * Formations › « Statistiques » (Pages › Formations › Statistiques) : sur-titre à point rouge, titre centré
 * souligné de rouge, texte, chiffres clés dans des cartes blanches et bouton rouge.
 */
export function TrainingsStats({ page }: { page: PublicPage | null }) {
  const stats = sectionOf<Heading & Cta & { figures?: Figure[] }>(page, "stats");
  if (!stats) return null;
  const figures = stats.figures ?? [];

  return (
    <Section className="pb-8 lg:pb-12">
      <div className="flex flex-col items-center text-center">
        <SectionHeading
          heading={{ ...stats, description: "" }}
          variant="display"
          align="center"
          className="max-w-4xl [&_h2]:text-3xl [&_h2]:sm:text-4xl [&_h2]:lg:text-5xl"
        />
        <span aria-hidden="true" className="mt-5 block h-1 w-16 rounded-full bg-brand-accent" />
        {stats.description && (
          <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">
            {stats.description}
          </p>
        )}
      </div>

      {figures.length > 0 && (
        <dl className="mx-auto mt-12 flex max-w-5xl flex-wrap justify-center gap-5">
          {figures.map((figure, index) => (
            <div
              key={index}
              className="flex w-full flex-col items-center justify-center rounded-2xl bg-card px-6 py-8 text-center shadow-[0_20px_45px_-28px_rgba(0,0,0,0.35)] ring-1 ring-border/70 sm:w-64"
            >
              <dt className="order-last mt-3 font-semibold text-primary/80 dark:text-foreground/80">
                {figure.label}
              </dt>
              <dd className="font-heading text-4xl font-extrabold text-primary dark:text-foreground sm:text-5xl">
                <CountUp value={figure.value} />
                {figure.suffix}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {stats.ctaLabel && (
        <div className="mt-10 flex justify-center">
          <CtaButton label={stats.ctaLabel} href={stats.ctaUrl} className="rounded-full" />
        </div>
      )}
    </Section>
  );
}
