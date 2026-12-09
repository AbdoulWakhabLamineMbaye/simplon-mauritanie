import { ArrowUp, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { useSiteSettings } from "@/lib/site-settings";

/** Part de la page déjà parcourue, de 0 à 1. */
function scrollProgress(): number {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

/**
 * Boutons flottants : WhatsApp (s'il figure dans les réseaux sociaux) et retour en haut de page, dont le
 * contour rouge se remplit au fil du défilement pour montrer où l'on est dans la page.
 */
export function FloatingActions() {
  const { footer } = useSiteSettings();
  const whatsapp = footer.socials.find((social) => social.network === "whatsapp")?.url;
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Une mise à jour par image affichée au plus, même si le navigateur envoie beaucoup d'événements.
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 600);
      setProgress(scrollProgress());
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  function backToTop() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-3">
      {whatsapp && (
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Nous écrire sur WhatsApp"
          className="flex size-14 items-center justify-center rounded-full bg-success text-white shadow-lg transition hover:-translate-y-0.5"
        >
          <MessageCircle aria-hidden="true" className="size-6" />
        </a>
      )}
      {scrolled && (
        <button
          type="button"
          onClick={backToTop}
          aria-label="Revenir en haut de la page"
          className="relative flex size-14 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition animate-in fade-in hover:-translate-y-0.5 dark:bg-brand-green dark:text-primary-foreground"
        >
          {/* Contour de progression : piste discrète, puis la part parcourue en rouge, depuis le haut. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 56 56"
            className="absolute inset-0 size-full -rotate-90"
          >
            <circle
              cx="28"
              cy="28"
              r="26"
              fill="none"
              strokeWidth="3"
              className="stroke-white/15"
            />
            <circle
              data-testid="scroll-progress"
              cx="28"
              cy="28"
              r="26"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset={100 - progress * 100}
              className="stroke-brand-accent"
            />
          </svg>
          <ArrowUp aria-hidden="true" className="relative size-6" />
        </button>
      )}
    </div>
  );
}
