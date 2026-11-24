import type { ReactNode } from "react";

import { Container } from "@/components/shared/layout";
import { CtaButton } from "@/components/shared/SmartLink";
import { filled, type Cta, type Heading } from "@/lib/content";

export type HeroContent = Heading & Cta & { imageUrl?: string };

/**
 * Bandeau d'en-tête des pages intérieures (section « Bannière » de chaque page). `fallbackTitle` garantit un
 * titre <h1> même si la section n'est pas publiée.
 */
export function PageHero({
  hero,
  fallbackTitle,
  children,
}: {
  hero: HeroContent | undefined;
  fallbackTitle: string;
  children?: ReactNode;
}) {
  const title = filled(hero?.title) ? hero.title : fallbackTitle;
  return (
    <section className="relative isolate overflow-hidden bg-primary text-primary-foreground dark:bg-card">
      {filled(hero?.imageUrl) && (
        <>
          <img
            src={hero.imageUrl}
            alt=""
            className="absolute inset-0 -z-20 size-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-primary via-primary/90 to-primary/40"
          />
        </>
      )}
      <div
        aria-hidden="true"
        className="absolute -right-24 -top-24 -z-10 size-96 rounded-full bg-brand-green/20 blur-3xl"
      />
      <Container className="py-20 lg:py-28">
        {filled(hero?.eyebrow) && (
          <p className="text-xs font-bold uppercase tracking-wider text-brand-green">
            {hero.eyebrow}
          </p>
        )}
        <h1 className="mt-4 max-w-4xl text-4xl font-extrabold leading-tight md:text-6xl">
          {title}
        </h1>
        {filled(hero?.description) && (
          <p className="mt-6 max-w-2xl text-lg leading-8 text-primary-foreground/75">
            {hero.description}
          </p>
        )}
        {filled(hero?.ctaLabel) && (
          <div className="mt-8">
            <CtaButton label={hero.ctaLabel} href={hero.ctaUrl} variant="light" />
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
