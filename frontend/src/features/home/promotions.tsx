import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { Countdown } from "@/components/shared/Countdown";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Promotion } from "@/lib/api/types";
import { filled } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Image adaptée à l'écran : variante portrait sur mobile si elle existe. */
export function PromotionImage({
  promotion,
  className,
}: {
  promotion: Promotion;
  className?: string;
}) {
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
  // Affiche : une image seule (ni accroche, ni texte, ni compte à rebours), présentée en entier.
  const isPoster =
    Boolean(popup.imageUrl) && !filled(popup.headline) && !filled(popup.text) && !popup.countdownTo;
  // Sur l'affiche, le bouton déborde du coin (comme sur simplon.sn) ; sur la carte, il reste dedans.
  const closeButton = (outside: boolean) => (
    <button
      type="button"
      onClick={() => setPopup(null)}
      aria-label="Fermer"
      className={cn(
        "absolute z-10 flex size-10 items-center justify-center rounded-full bg-white text-primary shadow-lg ring-1 ring-black/10 transition hover:scale-105 hover:text-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent",
        outside ? "-right-2 -top-2 sm:-right-3 sm:-top-3" : "right-3 top-3",
      )}
    >
      <X aria-hidden="true" className="size-5" strokeWidth={2.5} />
    </button>
  );
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={popup.title}
      onClick={(event) => event.target === event.currentTarget && setPopup(null)}
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/60 p-4 animate-in fade-in"
    >
      {/* L'image n'est jamais recadrée : elle tient en entier dans l'écran (affiches, visuels avec du texte). */}
      {isPoster ? (
        <div className="relative w-fit max-w-full rounded-3xl bg-white p-2.5 shadow-2xl animate-in zoom-in-95 sm:p-3">
          {closeButton(true)}
          <PromotionImage
            promotion={popup}
            className="block max-h-[calc(100svh-4rem)] w-auto max-w-full rounded-2xl object-contain"
          />
          <CtaButton
            label={popup.ctaLabel}
            href={popup.ctaUrl ?? undefined}
            className="absolute bottom-6 left-1/2 h-12 -translate-x-1/2 whitespace-nowrap rounded-full"
          />
        </div>
      ) : (
        <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-primary text-white shadow-2xl animate-in zoom-in-95">
          {closeButton(false)}
          <PromotionImage
            promotion={popup}
            className="block max-h-[55svh] w-full bg-black/30 object-contain"
          />
          <div className="p-7">
            <PromotionText promotion={popup} />
          </div>
        </div>
      )}
    </div>
  );
}
