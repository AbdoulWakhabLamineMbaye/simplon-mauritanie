import type { ReactNode } from "react";

import { Container } from "@/components/shared/layout";
import { CtaButton } from "@/components/shared/SmartLink";
import { filled, type Cta, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

export type HeroContent = Heading & Cta & { imageUrl?: string };

/**
 * Bandeau d'en-tête des pages intérieures (section « Bannière » de chaque page). `fallbackTitle` garantit un
 * titre <h1> même si la section n'est pas publiée.
 */
export function PageHero({
  hero,
  fallbackTitle,
  tone = "primary",
  children,
}: {
  hero: HeroContent | undefined;
  fallbackTitle: string;
  /** `primary` : fond noir (par défaut) ; `accent` : fond rouge Simplon (page Formations…). */
  tone?: "primary" | "accent";
  children?: ReactNode;
}) {
  const title = filled(hero?.title) ? hero.title : fallbackTitle;
  const accent = tone === "accent";
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden text-primary-foreground",
        accent ? "bg-brand-accent text-white" : "bg-primary dark:bg-card",
      )}
    >
      {filled(hero?.imageUrl) && (
        <>
          <img
            src={hero.imageUrl}
            alt=""
            className="absolute inset-0 -z-20 size-full object-cover"
          />
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-0 -z-10 bg-gradient-to-r",
              accent
                ? "from-brand-accent via-brand-accent/90 to-brand-accent/40"
                : "from-primary via-primary/90 to-primary/40",
            )}
          />
        </>
      )}
      <div
        aria-hidden="true"
        className={cn(
          "absolute -right-24 -top-24 -z-10 size-96 rounded-full blur-3xl",
          accent ? "bg-white/15" : "bg-brand-green/20",
        )}
      />
      {accent && (
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-24 -z-10 size-80 rounded-full bg-black/15 blur-3xl"
        />
      )}
      <Container className="py-20 lg:py-28">
        {filled(hero?.eyebrow) && (
          <p
            className={cn(
              "text-xs font-bold uppercase tracking-wider",
              accent ? "text-white/85" : "text-brand-green",
            )}
          >
            {hero.eyebrow}
          </p>
        )}
        <h1 className="mt-4 max-w-4xl text-4xl font-extrabold leading-tight md:text-6xl">
          {title}
        </h1>
        {filled(hero?.description) && (
          <p
            className={cn(
              "mt-6 max-w-2xl text-lg leading-8",
              accent ? "text-white/90" : "text-primary-foreground/75",
            )}
          >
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
