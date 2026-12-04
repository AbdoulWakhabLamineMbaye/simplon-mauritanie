import { Pause, Play } from "lucide-react";
import { type CSSProperties, useEffect, useState } from "react";

import { SimplonLogo } from "@/components/layout/SimplonLogo";
import { Countdown } from "@/components/shared/Countdown";
import { CtaButton } from "@/components/shared/SmartLink";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Promotion } from "@/lib/api/types";
import { filled } from "@/lib/content";
import { cn } from "@/lib/utils";
import { videoSource } from "@/lib/video";

import { PromotionImage } from "./promotions";

/*
 * Bannière de l'accueil : diaporama plein écran des diapositives du back-office
 * (Pop-up et diaporama › type « Diapositive »). Deux présentations :
 *  - « bannière » (accroche ou texte saisis) : photo de fond, texte à gauche, boutons, décors et logo flottant ;
 *  - « affiche » (image seule) : l'image entière, comme une affiche, avec son bouton par-dessus.
 */

const isArtwork = (slide: Promotion) =>
  Boolean(slide.imageUrl) && !filled(slide.headline) && !filled(slide.text);

/** Délai d'apparition, pour faire entrer les éléments d'une diapositive l'un après l'autre. */
const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

// --- Décors -------------------------------------------------------------------------------------

const STAR = "M0-12C2-3 3-2 12 0 3 2 2 3 0 12-2 3-3 2-12 0-3-2-2-3 0-12Z";
const HALF_CIRCLE = "M-16 0A16 16 0 0 1 16 0Z";
const DATA_LINES: [number, number][] = [
  [40, 600],
  [78, 650],
  [138, 590],
  [178, 680],
  [238, 700],
  [302, 600],
  [346, 640],
  [370, 590],
  [402, 645],
  [438, 640],
];

function hexagon(cx: number, cy: number, r: number) {
  const points = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i + Math.PI / 6;
    return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
  });
  return points.join(" ");
}
const HEXAGONS: [number, number, number][] = [
  [1395, 600, 44],
  [1300, 690, 26],
  [1250, 760, 18],
  [1350, 720, 18],
  [1420, 700, 22],
  [1190, 740, 14],
  [1310, 610, 14],
  [1440, 780, 30],
];

/** Courbes, formes et motifs « data » aux couleurs de la charte (rouge, vert d'eau, orange). */
function BannerDecor() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 800"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 -z-[5] hidden size-full md:block"
    >
      <g fill="none" stroke="white" strokeOpacity="0.22" strokeWidth="1.4">
        <path d="M470 800C590 650 720 560 960 470S1330 250 1440 30" />
        <path d="M530 800C650 660 780 580 1010 495S1370 290 1440 120" />
        <path d="M590 800C710 680 840 610 1060 525S1400 330 1440 220" />
      </g>
      <g className="motion-safe:animate-[banner-float_3s_ease-in-out_infinite_alternate]">
        <path d={HALF_CIRCLE} transform="translate(1392 130) rotate(110)" fill="#64CCC9" />
        <path d={STAR} transform="translate(1372 318) rotate(12)" fill="#E40046" />
      </g>
      <g className="motion-safe:animate-[banner-float_3.6s_ease-in-out_0.8s_infinite_alternate]">
        <path d={HALF_CIRCLE} transform="translate(705 548) rotate(12)" fill="#FF8674" />
        <path d={STAR} transform="translate(612 712) rotate(-8)" fill="#E40046" />
      </g>
      <g stroke="white" strokeOpacity="0.35">
        {DATA_LINES.map(([x, top]) => (
          <g key={x}>
            <line x1={x} y1={top} x2={x} y2={800} strokeWidth="1" />
            <circle cx={x} cy={top} r="3" fill="white" fillOpacity="0.75" stroke="none" />
          </g>
        ))}
      </g>
      <g fill="none" stroke="#64CCC9" strokeOpacity="0.7" strokeWidth="1.6">
        {HEXAGONS.map(([cx, cy, r]) => (
          <polygon key={`${cx}-${cy}`} points={hexagon(cx, cy, r)} />
        ))}
      </g>
    </svg>
  );
}

/** Cercle « tech » qui tourne lentement derrière le logo. */
function TechRing({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      className={cn(
        "pointer-events-none motion-safe:animate-[spin_40s_linear_infinite]",
        className,
      )}
    >
      <g fill="none" stroke="#64CCC9" strokeOpacity="0.45">
        <circle cx="100" cy="100" r="96" strokeDasharray="2 10" />
        <circle cx="100" cy="100" r="78" strokeDasharray="40 14 6 14" strokeWidth="2" />
        <circle cx="100" cy="100" r="58" strokeOpacity="0.3" />
        <circle cx="100" cy="100" r="40" strokeDasharray="10 6" strokeWidth="3" />
        <path d="M100 0v30M100 170v30M0 100h30M170 100h30" strokeOpacity="0.35" />
      </g>
    </svg>
  );
}

// --- Boutons et vidéo ---------------------------------------------------------------------------

/** Lecteur de la vidéo d'une diapositive, dans une fenêtre par-dessus la page. */
function SlideVideoDialog({
  url,
  title,
  open,
  onOpenChange,
}: {
  url: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const source = videoSource(url);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl overflow-hidden border-0 bg-black p-0 sm:rounded-2xl">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {open &&
          (source.type === "embed" ? (
            <iframe
              src={source.src}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="aspect-video w-full"
            />
          ) : (
            <video src={source.src} controls autoPlay className="aspect-video w-full" />
          ))}
      </DialogContent>
    </Dialog>
  );
}

/** Bouton rond « Voir la vidéo » : pastille blanche, triangle rouge et onde qui pulse. */
function PlayVideoButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group/play inline-flex items-center gap-3 rounded-full font-heading text-lg font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-black"
    >
      <span className="relative flex size-14 shrink-0 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-white/50 motion-safe:animate-[banner-pulse_1.5s_ease-out_infinite]"
        />
        <span className="relative flex size-14 items-center justify-center rounded-full bg-white text-brand-accent shadow-lg transition-transform duration-300 group-hover/play:scale-110">
          <Play aria-hidden="true" className="ml-0.5 size-5 fill-current" />
        </span>
      </span>
      Voir la vidéo
    </button>
  );
}

// --- Diapositives -------------------------------------------------------------------------------

const ENTER = "motion-safe:animate-[reveal_900ms_ease-out_both]";

function BannerSlide({
  slide,
  active,
  onPlay,
}: {
  slide: Promotion;
  active: boolean;
  onPlay: () => void;
}) {
  const words = slide.headline.trim().split(/\s+/);
  const headlineClass =
    "font-heading text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl xl:text-[3.5rem]";
  const headline = words.map((word, i) => (
    <span key={i}>
      <span
        className="inline-block motion-safe:animate-[hero-word_700ms_cubic-bezier(0.22,1,0.36,1)_both]"
        style={delay(120 + i * 70)}
      >
        {word}
      </span>{" "}
    </span>
  ));

  return (
    <>
      <PromotionImage
        promotion={slide}
        className={cn(
          "absolute inset-0 -z-20 size-full object-cover transition-transform duration-[9000ms] ease-out",
          active ? "scale-100" : "scale-110",
        )}
      />
      {/* Voile : texte lisible sur n'importe quelle photo (plus couvrant sur mobile). */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-black/50 md:bg-transparent md:bg-gradient-to-r md:from-black/75 md:via-black/30 md:to-black/0"
      />
      <BannerDecor />

      {/* Logo flottant et cercle « tech », comme sur la bannière de Simplon Sénégal. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[14%] right-[6%] hidden lg:block xl:right-[14%]"
      >
        <TechRing className="absolute left-1/2 top-1/2 size-60 -translate-x-1/2 -translate-y-1/2" />
        <div className="motion-safe:animate-[banner-float_2.5s_ease-in-out_infinite_alternate]">
          <SimplonLogo variant="white" title="" className="h-14 drop-shadow-lg xl:h-16" />
        </div>
      </div>

      <div className="mx-auto flex min-h-[inherit] max-w-7xl flex-col justify-center px-5 pb-24 pt-12 lg:px-8">
        <div key={active ? "on" : "off"} className="max-w-2xl">
          {filled(slide.headline) &&
            (active ? (
              <h1 className={headlineClass}>{headline}</h1>
            ) : (
              <p className={headlineClass}>{headline}</p>
            ))}
          {filled(slide.text) && (
            <p
              className={cn("mt-6 max-w-xl text-lg leading-8 text-white/90 sm:text-xl", ENTER)}
              style={delay(450)}
            >
              {slide.text}
            </p>
          )}
          {slide.countdownTo && (
            <div className={cn("mt-6", ENTER)} style={delay(550)}>
              <Countdown
                to={slide.countdownTo}
                label={slide.countdownLabel}
                doneLabel="C’est parti !"
              />
            </div>
          )}
          {(filled(slide.ctaLabel) || filled(slide.videoUrl)) && (
            <div
              className={cn("mt-10 flex flex-wrap items-center gap-x-6 gap-y-5", ENTER)}
              style={delay(650)}
            >
              <CtaButton
                label={slide.ctaLabel}
                href={slide.ctaUrl ?? undefined}
                variant="light"
                className="h-14 rounded-full px-8 text-brand-accent shadow-[0_12px_26px_-16px_rgba(0,0,0,0.45)] hover:bg-primary hover:text-white"
              />
              {filled(slide.videoUrl) && <PlayVideoButton onClick={onPlay} />}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/** Diapositive « affiche » : l'image entière, sur un fond flou tiré d'elle-même, avec son bouton. */
function ArtworkSlide({ slide }: { slide: Promotion }) {
  return (
    <>
      {slide.imageUrl && (
        <img
          src={slide.imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 size-full scale-110 object-cover opacity-60 blur-2xl"
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/40" />
      <div className="mx-auto flex min-h-[inherit] max-w-7xl items-center justify-center px-5 pb-20 pt-10 lg:px-8">
        <div className="relative">
          <PromotionImage
            promotion={slide}
            className="max-h-[min(70svh,40rem)] w-auto rounded-2xl object-contain shadow-2xl"
          />
          <CtaButton
            label={slide.ctaLabel}
            href={slide.ctaUrl ?? undefined}
            className="absolute -bottom-5 left-1/2 h-12 -translate-x-1/2 whitespace-nowrap rounded-full"
          />
        </div>
      </div>
    </>
  );
}

// --- Diaporama ----------------------------------------------------------------------------------

/**
 * Défile seul selon la durée de chaque diapositive, en fondu ; s'arrête au survol, au focus clavier,
 * pendant la vidéo ou avec le bouton pause.
 */
export function HomeBanner({ slides }: { slides: Promotion[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const current = slides[index];
  const paused = hovered || stopped || videoOpen;

  useEffect(() => {
    if (slides.length < 2 || paused || !current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(
      () => setIndex((value) => (value + 1) % slides.length),
      current.durationSeconds * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [index, paused, slides.length, current]);

  if (!current) return null;

  return (
    <section
      aria-roledescription="carrousel"
      aria-label="À la une"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="relative isolate min-h-[32rem] overflow-hidden bg-primary text-white sm:min-h-[34rem] lg:min-h-[36rem] xl:min-h-[38rem]"
    >
      {/* Fond de secours (diapositive sans image) : halos aux couleurs de la charte. */}
      <div
        aria-hidden="true"
        className="absolute -left-32 top-10 -z-30 size-[28rem] rounded-full bg-brand-green/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 right-0 -z-30 size-[30rem] rounded-full bg-brand-accent/25 blur-3xl"
      />

      {slides.map((slide, slideIndex) => {
        const active = slideIndex === index;
        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="diapositive"
            aria-label={`${slideIndex + 1} sur ${slides.length}`}
            aria-hidden={!active}
            inert={!active}
            className={cn(
              "isolate min-h-[inherit] transition-opacity duration-1000 ease-out",
              active ? "relative z-10 opacity-100" : "absolute inset-0 opacity-0",
            )}
          >
            {isArtwork(slide) ? (
              <ArtworkSlide slide={slide} />
            ) : (
              <BannerSlide slide={slide} active={active} onPlay={() => setVideoOpen(true)} />
            )}
          </div>
        );
      })}

      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-7 z-20 flex items-center justify-center gap-3">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setIndex(slideIndex)}
              aria-label={`Afficher la diapositive ${slideIndex + 1}`}
              aria-current={slideIndex === index}
              className={cn(
                "size-3.5 rounded-full border-2 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black",
                slideIndex === index
                  ? "border-white bg-brand-accent"
                  : "border-white/80 bg-white/30 hover:bg-white/70",
              )}
            />
          ))}
          <button
            type="button"
            onClick={() => setStopped((value) => !value)}
            aria-label={stopped ? "Reprendre le défilement" : "Mettre le défilement en pause"}
            className="ml-1 rounded-full p-1.5 text-white/70 transition hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {stopped ? (
              <Play aria-hidden="true" className="size-3.5 fill-current" />
            ) : (
              <Pause aria-hidden="true" className="size-3.5 fill-current" />
            )}
          </button>
        </div>
      )}

      {filled(current.videoUrl) && (
        <SlideVideoDialog
          url={current.videoUrl}
          title={filled(current.headline) ? current.headline : current.title}
          open={videoOpen}
          onOpenChange={setVideoOpen}
        />
      )}
    </section>
  );
}
