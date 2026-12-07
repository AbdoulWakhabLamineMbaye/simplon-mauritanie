import { useState } from "react";

import { Container } from "@/components/shared/layout";
import { CtaButton } from "@/components/shared/SmartLink";
import { PlayVideoButton, VideoDialog } from "@/components/shared/VideoDialog";
import { filled, type Cta, type Heading } from "@/lib/content";

export type FabriqueHeroContent = Heading & Cta & { imageUrl?: string | undefined };

/**
 * La Fabrique › bannière : photo plein cadre (Bannière › Image de fond, sinon l'image de « Notre histoire »),
 * titre, texte, bouton facultatif et « Voir la vidéo » quand une vidéo est saisie dans « Notre histoire ».
 */
export function FabriqueHero({
  hero,
  fallbackImageUrl,
  videoUrl,
}: {
  hero: FabriqueHeroContent | undefined;
  fallbackImageUrl?: string | undefined;
  videoUrl?: string | undefined;
}) {
  const [videoOpen, setVideoOpen] = useState(false);
  const title = filled(hero?.title) ? hero.title : "La Fabrique";
  const imageUrl = filled(hero?.imageUrl) ? hero.imageUrl : fallbackImageUrl;

  return (
    <section className="relative isolate overflow-hidden bg-primary text-white">
      {filled(imageUrl) ? (
        <img src={imageUrl} alt="" className="absolute inset-0 -z-20 size-full object-cover" />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_30%_20%,var(--color-brand-green)_0%,transparent_45%),linear-gradient(135deg,var(--color-primary),oklch(0.3_0_0))]"
        />
      )}
      {/* Voile : texte lisible sur n'importe quelle photo (plus couvrant sur mobile). */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-black/55 md:bg-transparent md:bg-gradient-to-r md:from-black/80 md:via-black/40 md:to-black/0"
      />
      <HeroWaves />
      <Container className="flex min-h-[26rem] flex-col justify-center py-16 sm:min-h-[30rem] lg:min-h-[34rem] lg:py-20">
        <div className="max-w-2xl motion-safe:animate-[reveal_900ms_ease-out_both]">
          <h1 className="font-heading text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
            {title}
          </h1>
          {filled(hero?.description) && (
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/90">{hero.description}</p>
          )}
          {(filled(hero?.ctaLabel) || filled(videoUrl)) && (
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-5">
              <CtaButton
                label={hero?.ctaLabel}
                href={hero?.ctaUrl}
                variant="light"
                className="h-14 rounded-full px-8 text-brand-accent hover:bg-primary hover:text-white"
              />
              {filled(videoUrl) && <PlayVideoButton onClick={() => setVideoOpen(true)} />}
            </div>
          )}
        </div>
      </Container>
      {filled(videoUrl) && (
        <VideoDialog url={videoUrl} title={title} open={videoOpen} onOpenChange={setVideoOpen} />
      )}
    </section>
  );
}

/** Courbes blanches à droite, comme sur la maquette. */
function HeroWaves() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 400"
      fill="none"
      className="pointer-events-none absolute -right-10 top-0 -z-10 hidden h-full w-[35%] text-white md:block"
      preserveAspectRatio="none"
    >
      <path
        d="M120 400C150 260 240 300 270 190C300 80 360 60 400 20"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M90 400C110 300 200 320 240 210C280 100 330 90 400 70"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M300 0C330 40 360 60 400 70"
        stroke="var(--color-brand-green)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
