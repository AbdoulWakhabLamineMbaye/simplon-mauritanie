import { ArrowUp, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { useSiteSettings } from "@/lib/site-settings";

/** Boutons flottants : WhatsApp (s'il figure dans les réseaux sociaux) et retour en haut de page. */
export function FloatingActions() {
  const { footer } = useSiteSettings();
  const whatsapp = footer.socials.find((social) => social.network === "whatsapp")?.url;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Revenir en haut de la page"
          className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition animate-in fade-in hover:-translate-y-0.5 dark:bg-brand-green dark:text-primary-foreground"
        >
          <ArrowUp aria-hidden="true" className="size-6" />
        </button>
      )}
    </div>
  );
}
