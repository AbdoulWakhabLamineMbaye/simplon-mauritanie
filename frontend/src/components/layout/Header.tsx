import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Megaphone, Menu } from "lucide-react";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { LanguageSwitcher, ThemeToggle } from "@/components/layout/Preferences";
import { SmartLink } from "@/components/shared/SmartLink";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { filled } from "@/lib/content";
import { MAIN_NAV, SECONDARY_NAV } from "@/lib/site";
import { useSiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

// Fond blanc, liens en bleu canard (celui du logo) ; survol et page active en rouge Simplon. En thème sombre, le rouge manque de
// contraste sur le noir pour un texte de cette taille : le vert d'eau prend le relais.
const navLinkClass =
  "relative whitespace-nowrap py-2 text-sm font-medium text-brand-blue transition-colors dark:text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-brand-accent after:transition-transform after:duration-300 after:ease-out hover:text-brand-accent hover:after:scale-x-100 focus-visible:outline-none focus-visible:after:scale-x-100 data-[status=active]:font-semibold data-[status=active]:text-brand-accent data-[status=active]:after:scale-x-100 dark:after:bg-brand-green dark:hover:text-brand-green dark:data-[status=active]:text-brand-green xl:text-base";

/** Bandeau d'annonce facultatif (Paramètres › En-tête) : rentrée ouverte, événement… */
function AnnouncementBar() {
  const { header } = useSiteSettings();
  if (!filled(header.announcementText)) return null;
  const content = (
    <span className="inline-flex items-center gap-2">
      <Megaphone aria-hidden="true" className="size-4" />
      {header.announcementText}
    </span>
  );
  return (
    <div className="bg-brand-accent px-5 py-2 text-center text-sm font-semibold text-white">
      {filled(header.announcementUrl) ? (
        <SmartLink href={header.announcementUrl} className="underline-offset-4 hover:underline">
          {content}
        </SmartLink>
      ) : (
        content
      )}
    </div>
  );
}

export function Header() {
  const { header } = useSiteSettings();

  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 shadow-[0_10px_30px_-22px_rgba(0,0,0,0.35)] backdrop-blur">
        <div className="mx-auto flex h-20 max-w-[90rem] items-center justify-between gap-6 px-5 lg:px-8">
          <Link to="/" aria-label="Accueil" className="shrink-0">
            <BrandLogo className="h-8 lg:h-9" />
          </Link>

          <nav
            className="hidden items-center gap-6 lg:flex xl:gap-9"
            aria-label="Navigation principale"
          >
            {MAIN_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(navLinkClass, item.highlight && "animate-pulse hover:animate-none")}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <LanguageSwitcher className="hidden md:inline-flex" />
            <ThemeToggle />
            {/* Bouton d'appel : libellé et lien réglés dans le back-office (Paramètres › En-tête). */}
            {filled(header.ctaLabel) && filled(header.ctaUrl) && (
              <SmartLink
                href={header.ctaUrl}
                className="group/cta ml-2 hidden h-12 items-center gap-2 rounded-xl bg-brand-accent px-6 text-base font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-brand-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 lg:inline-flex"
              >
                {header.ctaLabel}
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-5 transition-transform group-hover/cta:-translate-y-0.5"
                  strokeWidth={2.5}
                />
              </SmartLink>
            )}

            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-foreground hover:bg-muted hover:text-brand-accent lg:hidden"
                  aria-label="Ouvrir le menu"
                >
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent className="w-[88vw] overflow-y-auto bg-background pt-16">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <nav className="flex flex-col" aria-label="Navigation mobile">
                  {[...MAIN_NAV, ...SECONDARY_NAV, { to: "/contact", label: "Contact" }].map(
                    (item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="border-b border-border py-4 text-lg font-bold text-brand-blue transition-colors dark:text-foreground hover:text-brand-accent data-[status=active]:text-brand-accent"
                      >
                        {item.label}
                      </Link>
                    ),
                  )}
                  <LanguageSwitcher className="mt-6 rounded-xl border border-border" />
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
