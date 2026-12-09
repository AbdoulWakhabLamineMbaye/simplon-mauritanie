import { Link } from "@tanstack/react-router";
import {
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { NewsletterBlock } from "@/components/layout/NewsletterBlock";
import { Container } from "@/components/shared/layout";
import { filled } from "@/lib/content";
import { openCookieSettings } from "@/lib/cookie-consent";
import { LEGAL_NAV } from "@/lib/site";
import { useSiteSettings } from "@/lib/site-settings";

const SOCIAL_ICONS: Record<string, { Icon: LucideIcon; label: string }> = {
  facebook: { Icon: Facebook, label: "Facebook" },
  linkedin: { Icon: Linkedin, label: "LinkedIn" },
  instagram: { Icon: Instagram, label: "Instagram" },
  x: { Icon: Twitter, label: "X" },
  youtube: { Icon: Youtube, label: "YouTube" },
  tiktok: { Icon: Music2, label: "TikTok" },
  whatsapp: { Icon: MessageCircle, label: "WhatsApp" },
};

type FooterLink = { to: string; label: string } | "cookies";

/** Colonnes de liens ; « cookies » est le bouton « Paramètres cookies », qui rouvre le bandeau cookies. */
const LINK_COLUMNS: readonly { id: string; title: string; links: readonly FooterLink[] }[] = [
  {
    id: "footer-liens",
    title: "Liens rapides",
    links: [
      { to: "/", label: "Accueil" },
      { to: "/la-fabrique", label: "La Fabrique" },
      { to: "/formations", label: "Formations" },
      { to: "/partenariats", label: "Partenariats" },
      "cookies",
    ],
  },
  {
    id: "footer-ressources",
    title: "Ressources",
    links: [
      { to: "/nos-solutions", label: "Nos solutions" },
      { to: "/rentrees", label: "Rentrées" },
      { to: "/actualites", label: "Actualités" },
      { to: "/contact", label: "Contact" },
      { to: "/faq", label: "FAQ" },
    ],
  },
];

// Contour de focus blanc : celui du navigateur se voit mal sur le rouge.
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const LINK = `rounded-sm underline-offset-4 transition-colors hover:text-white hover:underline ${FOCUS}`;

/**
 * Pied de page, d'après la maquette : fond rouge, logo blanc, présentation et réseaux sociaux, liens rapides,
 * ressources, coordonnées (Paramètres › Pied de page), puis le copyright à gauche et les mentions légales à droite.
 */
export function Footer() {
  const { footer, identity } = useSiteSettings();
  const socials = footer.socials.filter(
    (social) => SOCIAL_ICONS[social.network] && filled(social.url),
  );

  return (
    <>
      <NewsletterBlock />
      <footer className="bg-brand-accent text-white">
        <Container className="grid gap-12 pt-14 pb-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.8fr_1.3fr] lg:gap-12">
          <div>
            <BrandLogo inverse className="h-12" />
            {filled(footer.description) && (
              <p className="mt-5 max-w-xs text-sm leading-6 text-white/90">{footer.description}</p>
            )}
            {socials.length > 0 && (
              <ul className="mt-6 -ml-2 flex flex-wrap gap-2" aria-label="Réseaux sociaux">
                {socials.map((social) => {
                  const { Icon, label } = SOCIAL_ICONS[social.network]!;
                  return (
                    <li key={social.url}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${identity.siteName} sur ${label}`}
                        className={`flex size-9 items-center justify-center rounded-full transition hover:bg-white hover:text-brand-accent ${FOCUS}`}
                      >
                        <Icon aria-hidden="true" className="size-5" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {LINK_COLUMNS.map((column) => (
            <nav key={column.id} aria-labelledby={column.id}>
              <h2 id={column.id} className="text-lg font-bold">
                {column.title}
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-white/90">
                {column.links.map((link) =>
                  link === "cookies" ? (
                    <li key="cookies">
                      <button
                        type="button"
                        onClick={openCookieSettings}
                        className={`${LINK} cursor-pointer text-left`}
                      >
                        Paramètres cookies
                      </button>
                    </li>
                  ) : (
                    <li key={link.to}>
                      <Link to={link.to} className={LINK}>
                        {link.label}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </nav>
          ))}

          <address className="not-italic">
            <h2 className="text-lg font-bold">Contact</h2>
            <ul className="mt-5 space-y-4 text-sm text-white/90">
              <li className="flex gap-3">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                {footer.address}
              </li>
              {[footer.phone, footer.phoneSecondary].filter(filled).map((phone) => (
                <li key={phone} className="flex gap-3">
                  <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <a href={`tel:${phone.replace(/\s/g, "")}`} className={LINK}>
                    {phone}
                  </a>
                </li>
              ))}
              {filled(footer.email) && (
                <li className="flex gap-3">
                  <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <a href={`mailto:${footer.email}`} className={LINK}>
                    {footer.email}
                  </a>
                </li>
              )}
              {filled(footer.openingHours) && (
                <li className="flex gap-3">
                  <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  {footer.openingHours}
                </li>
              )}
            </ul>
          </address>
        </Container>
        <div className="border-t border-white/30">
          {/* À droite, de la place pour le bouton « retour en haut », qui flotte par-dessus. */}
          <Container className="flex flex-col items-center gap-3 pt-6 pb-24 text-center text-sm text-white/90 sm:flex-row sm:justify-between sm:pb-6 sm:text-left">
            <p>{footer.copyright}</p>
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-1 sm:mr-16">
              {LEGAL_NAV.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={LINK}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </div>
      </footer>
    </>
  );
}
