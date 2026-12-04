import { useEffect, useState } from "react";

import { MediaImage } from "@/components/shared/MediaImage";
import { CtaButton } from "@/components/shared/SmartLink";
import type { PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";

type HeroSection = Heading & {
  highlight?: string;
  primaryCtaLabel?: string;
  primaryCtaUrl?: string;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
  images?: { imageUrl: string; alt?: string }[];
};

/** Titre de la bannière, avec le mot mis en valeur souligné aux couleurs de la marque. */
function HighlightedTitle({ title, highlight }: { title: string; highlight?: string | undefined }) {
  if (!filled(highlight) || !title.includes(highlight)) return <>{title}</>;
  const [before, after] = title.split(highlight);
  return (
    <>
      {before}
      <span className="bg-[linear-gradient(var(--color-brand-accent),var(--color-brand-accent))] bg-[length:100%_0.12em] bg-bottom bg-no-repeat text-brand-green animate-[hero-highlight_900ms_ease-out_400ms_both]">
        {highlight}
      </span>
      {after}
    </>
  );
}

/**
 * Accueil › bannière de secours (Pages › Accueil › Bannière), affichée seulement quand aucune diapositive
 * n'est publiée dans Pop-up et diaporama.
 */
export function HomeHero({ page }: { page: PublicPage | null }) {
  const hero = sectionOf<HeroSection>(page, "hero");
  const images = hero?.images ?? [];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % images.length), 5000);
    return () => window.clearInterval(timer);
  }, [images.length]);

  const title = filled(hero?.title) ? hero.title : "Simplon Mauritanie";
  const image = images[index];

  return (
    <section className="relative isolate overflow-hidden bg-primary text-primary-foreground dark:bg-card">
      <div
        aria-hidden="true"
        className="absolute -left-32 top-10 -z-10 size-[28rem] rounded-full bg-brand-green/25 blur-3xl animate-[hero-drift_18s_ease-in-out_infinite]"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 right-0 -z-10 size-[30rem] rounded-full bg-brand-accent/25 blur-3xl animate-[hero-drift_22s_ease-in-out_infinite_reverse]"
      />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-28">
        <div>
          {filled(hero?.eyebrow) && (
            <p className="inline-flex rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-green">
              {hero.eyebrow}
            </p>
          )}
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">
            <HighlightedTitle title={title} highlight={hero?.highlight} />
          </h1>
          {filled(hero?.description) && (
            <p className="mt-6 max-w-xl text-lg leading-8 text-primary-foreground/80">
              {hero.description}
            </p>
          )}
          <div className="mt-10 flex flex-wrap gap-4">
            <CtaButton label={hero?.primaryCtaLabel} href={hero?.primaryCtaUrl} />
            <CtaButton
              label={hero?.secondaryCtaLabel}
              href={hero?.secondaryCtaUrl}
              variant="light"
            />
          </div>
        </div>
        <div className="relative">
          <div
            className="absolute -inset-4 -z-10 rotate-3 rounded-[2.5rem] bg-brand-green/30"
            aria-hidden="true"
          />
          <div className="overflow-hidden rounded-[2rem] shadow-2xl animate-[hero-unveil_1200ms_cubic-bezier(0.65,0,0.35,1)_both]">
            {image ? (
              <img
                key={image.imageUrl}
                src={image.imageUrl}
                alt={image.alt ?? ""}
                className="aspect-[4/5] w-full object-cover animate-[hero-slide-wipe_1800ms_cubic-bezier(0.65,0,0.35,1)_both]"
              />
            ) : (
              <MediaImage src={null} alt="Simplon Mauritanie" className="aspect-[4/5] w-full" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
