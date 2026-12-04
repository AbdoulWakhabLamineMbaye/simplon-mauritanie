import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { CookieConsentBanner } from "@/components/layout/CookieConsentBanner";
import { cn } from "@/lib/utils";

/**
 * Gabarit « plein écran » des formulaires (Candidater…), comme sur le site du Sénégal : panneau rouge à
 * gauche (fixe sur grand écran), contenu à droite avec « Retour au site ». Ni en-tête ni pied de page, pour
 * rester concentré sur le formulaire.
 */
export function FocusLayout({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    // Sur grand écran, la page ne défile pas : chaque colonne défile seule, sans barre de défilement visible
    // (molette, clavier et toucher fonctionnent). Sur mobile, la page défile normalement.
    <div className="min-h-screen bg-background lg:grid lg:h-screen lg:grid-cols-[minmax(22rem,0.42fr)_1fr] lg:overflow-hidden">
      <a
        href="#contenu"
        className="sr-only z-[60] rounded-lg bg-white px-4 py-2 font-bold text-brand-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Aller au formulaire
      </a>
      {/* Trame de points, comme sur la maquette ; elle suit le contenu quand le panneau défile. */}
      <aside className="no-scrollbar bg-brand-accent bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] text-white [background-attachment:local] [background-size:18px_18px] lg:h-screen lg:overflow-y-auto">
        <div className="flex min-h-full flex-col px-6 py-8 sm:px-10 lg:px-12 lg:py-12">
          {/* Sur mobile, le retour au site est en haut du panneau (le formulaire vient après). */}
          <BackLink className="mb-8 self-end bg-white/15 text-white ring-white/30 hover:bg-white hover:text-brand-accent lg:hidden" />
          {aside}
        </div>
      </aside>
      <div className="no-scrollbar flex min-h-screen flex-col lg:h-screen lg:overflow-y-auto">
        <div className="hidden justify-end border-b border-border px-6 py-4 sm:px-10 lg:flex">
          <BackLink className="text-primary ring-border hover:text-brand-accent hover:ring-brand-accent dark:text-foreground" />
        </div>
        <main id="contenu" className="flex-1 px-6 py-10 sm:px-10 lg:px-16 lg:py-14">
          {children}
        </main>
      </div>
      <CookieConsentBanner />
      {/* Point d'ancrage de la traduction automatique (voir lib/language.ts). */}
      <div id="google-translate-element" hidden />
    </div>
  );
}

function BackLink({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn(
        "inline-flex w-fit items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent",
        className,
      )}
    >
      <ArrowLeft aria-hidden="true" className="size-4" /> Retour au site
    </Link>
  );
}
