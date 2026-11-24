import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Countdown } from "@/components/shared/Countdown";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Promotion } from "@/lib/api/types";
import { filled } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Image adaptée à l'écran : variante portrait sur mobile si elle existe. */
function PromotionImage({ promotion, className }: { promotion: Promotion; className?: string }) {
  if (!promotion.imageUrl) return null;
  return (
    <picture>
      {promotion.mobileImageUrl && (
        <source media="(max-width: 640px)" srcSet={promotion.mobileImageUrl} />
      )}
      <img src={promotion.imageUrl} alt={promotion.imageAlt} className={className} />
    </picture>
  );
}

function PromotionText({ promotion }: { promotion: Promotion }) {
  return (
    <>
      {filled(promotion.headline) && (
        <p className="font-heading text-2xl font-extrabold sm:text-4xl">{promotion.headline}</p>
      )}
      {filled(promotion.text) && (
        <p className="mt-3 max-w-xl text-base text-white/85 sm:text-lg">{promotion.text}</p>
      )}
      {promotion.countdownTo && (
        <div className="mt-5">
          <Countdown
            to={promotion.countdownTo}
            label={promotion.countdownLabel}
            doneLabel="C’est parti !"
          />
        </div>
      )}
      <CtaButton label={promotion.ctaLabel} href={promotion.ctaUrl ?? undefined} className="mt-6" />
    </>
  );
}

/** Diaporama de l'accueil (Pop-up et diaporama › diapositives). Défile seul, s'arrête au survol. */
export function PromotionSlideshow({ slides }: { slides: Promotion[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = slides[index];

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
  const go = (delta: number) =>
    setIndex((value) => (value + delta + slides.length) % slides.length);

  return (
    <section
      aria-roledescription="carrousel"
      aria-label="Annonces"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative isolate overflow-hidden bg-primary text-white"
    >
      <div key={current.id} className="animate-[hero-slide-focus_900ms_ease-out_both]">
        <PromotionImage
          promotion={current}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/40 to-transparent"
        />
        <div className="mx-auto flex min-h-[26rem] max-w-7xl flex-col justify-center px-5 py-16 lg:px-8">
          <PromotionText promotion={current} />
        </div>
      </div>
      {slides.length > 1 && (
        <div className="absolute bottom-5 right-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Annonce précédente"
            className="rounded-full bg-white/15 p-2 backdrop-blur hover:bg-white/30"
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setIndex(slideIndex)}
              aria-label={`Annonce ${slideIndex + 1}`}
              aria-current={slideIndex === index}
              className={cn(
                "h-2 rounded-full transition-all",
                slideIndex === index ? "w-8 bg-white" : "w-2 bg-white/50",
              )}
            />
          ))}
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Annonce suivante"
            className="rounded-full bg-white/15 p-2 backdrop-blur hover:bg-white/30"
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      )}
    </section>
  );
}

const SEEN_KEY = (id: string) => `smr_popup_${id}`;

/** Vrai si le pop-up doit s'afficher, d'après sa fréquence et les affichages précédents sur ce navigateur. */
function shouldShow(popup: Promotion): boolean {
  try {
    const key = SEEN_KEY(popup.id);
    if (popup.frequency === "always") return true;
    if (popup.frequency === "session") return !sessionStorage.getItem(key);
    const seenAt = localStorage.getItem(key);
    if (!seenAt) return true;
    if (popup.frequency === "once") return false;
    return Date.now() - Number(seenAt) > 24 * 60 * 60 * 1000;
  } catch {
    return true;
  }
}

function markSeen(popup: Promotion) {
  try {
    sessionStorage.setItem(SEEN_KEY(popup.id), "1");
    localStorage.setItem(SEEN_KEY(popup.id), String(Date.now()));
  } catch {
    // Stockage indisponible : le pop-up pourra réapparaître.
  }
}

/** Pop-up de l'accueil (Pop-up et diaporama › pop-up) : le premier publié et à afficher, après son délai. */
export function PromotionPopup({ popups }: { popups: Promotion[] }) {
  const [popup, setPopup] = useState<Promotion | null>(null);

  useEffect(() => {
    const candidate = popups.find(shouldShow);
    if (!candidate) return;
    const timer = window.setTimeout(() => {
      setPopup(candidate);
      markSeen(candidate);
    }, candidate.delaySeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [popups]);

  useEffect(() => {
    if (!popup) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setPopup(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popup]);

  if (!popup) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={popup.title}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 animate-in fade-in"
    >
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-primary text-white shadow-2xl">
        <button
          type="button"
          onClick={() => setPopup(null)}
          aria-label="Fermer"
          className="absolute right-3 top-3 z-10 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
        <PromotionImage promotion={popup} className="max-h-[50vh] w-full object-cover" />
        {(filled(popup.headline) ||
          filled(popup.text) ||
          popup.countdownTo ||
          filled(popup.ctaLabel)) && (
          <div className="p-7">
            <PromotionText promotion={popup} />
          </div>
        )}
      </div>
    </div>
  );
}
