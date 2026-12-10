import { useRouterState } from "@tanstack/react-router";
import { type ReactNode, useRef } from "react";

import { ContactCta } from "@/components/layout/ContactCta";
import { CookieConsentBanner } from "@/components/layout/CookieConsentBanner";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

/**
 * Gabarit commun des pages publiques, avec l'animation au défilement des blocs. `contactCta` : bandeau
 * « Contactez-nous » avant le pied de page.
 */
export function SiteLayout({
  children,
  contactCta = true,
}: {
  children: ReactNode;
  contactCta?: boolean;
}) {
  const main = useRef<HTMLElement>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useScrollReveal(main, pathname);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#contenu"
        className="sr-only z-[60] rounded-lg bg-brand-accent px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Aller au contenu
      </a>
      <Header />
      <main ref={main} id="contenu" className="flex-1">
        {children}
        {contactCta && <ContactCta />}
      </main>
      <Footer />
      <FloatingActions />
      <CookieConsentBanner />
      {/* Point d'ancrage de la traduction automatique (voir lib/language.ts). */}
      <div id="google-translate-element" hidden />
    </div>
  );
}
