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
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { Container } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { filled } from "@/lib/content";
import { LEGAL_NAV, MAIN_NAV, SECONDARY_NAV } from "@/lib/site";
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

/** Invitation à s'abonner à la newsletter, au-dessus du pied de page (Paramètres › Bloc newsletter). */
function NewsletterBlock() {
  const { newsletter } = useSiteSettings();
  return (
    <section aria-labelledby="newsletter-title" className="bg-background">
      <Container className="grid items-center gap-10 py-14 md:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <MediaImage
          src={newsletter.imageUrl}
          alt=""
          className="order-last hidden h-80 w-full rounded-3xl md:order-first md:block"
        />
        <div>
          {filled(newsletter.eyebrow) && (
            <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
              {newsletter.eyebrow}
            </p>
          )}
          <h2
            id="newsletter-title"
            className="mt-2 text-3xl font-bold leading-tight text-primary sm:text-4xl dark:text-foreground"
          >
            {newsletter.title}
          </h2>
          {filled(newsletter.description) && (
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
              {newsletter.description}
            </p>
          )}
          <NewsletterForm
            buttonLabel={newsletter.buttonLabel}
            placeholder={newsletter.placeholder}
            source="footer"
          />
        </div>
      </Container>
    </section>
  );
}

export function Footer() {
  const { footer, identity } = useSiteSettings();
  const socials = footer.socials.filter(
    (social) => SOCIAL_ICONS[social.network] && filled(social.url),
  );

  return (
    <>
      <NewsletterBlock />
      <footer className="bg-primary text-primary-foreground dark:bg-card">
        <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandLogo inverse />
            {filled(footer.description) && (
              <p className="mt-5 max-w-xs text-sm leading-6 text-primary-foreground/70">
                {footer.description}
              </p>
            )}
            {socials.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Réseaux sociaux">
                {socials.map((social) => {
                  const { Icon, label } = SOCIAL_ICONS[social.network]!;
                  return (
                    <li key={social.url}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${identity.siteName} sur ${label}`}
                        className="flex size-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-brand-green hover:text-primary"
                      >
                        <Icon aria-hidden="true" className="size-5" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <nav aria-label="Le site">
            <h3 className="font-bold">Explorer</h3>
            <ul className="mt-4 space-y-3 text-sm text-primary-foreground/70">
              {MAIN_NAV.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="transition-colors hover:text-brand-green">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Ressources">
            <h3 className="font-bold">Ressources</h3>
            <ul className="mt-4 space-y-3 text-sm text-primary-foreground/70">
              {SECONDARY_NAV.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="transition-colors hover:text-brand-green">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <address className="not-italic">
            <h3 className="font-bold">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-primary-foreground/70">
              <li className="flex gap-2">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-green" />
                {footer.address}
              </li>
              {[footer.phone, footer.phoneSecondary].filter(filled).map((phone) => (
                <li key={phone} className="flex gap-2">
                  <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-green" />
                  <a
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="hover:text-primary-foreground hover:underline"
                  >
                    {phone}
                  </a>
                </li>
              ))}
              {filled(footer.email) && (
                <li className="flex gap-2">
                  <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-green" />
                  <a
                    href={`mailto:${footer.email}`}
                    className="hover:text-primary-foreground hover:underline"
                  >
                    {footer.email}
                  </a>
                </li>
              )}
              {filled(footer.openingHours) && (
                <li className="flex gap-2">
                  <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-green" />
                  {footer.openingHours}
                </li>
              )}
            </ul>
            <Link
              to="/contact"
              className="mt-5 inline-flex font-bold text-brand-green underline-offset-4 hover:underline"
            >
              Nous écrire
            </Link>
          </address>
        </Container>
        <div className="border-t border-primary-foreground/10">
          <Container className="flex flex-col items-center justify-between gap-3 py-5 text-xs text-primary-foreground/60 sm:flex-row">
            <p>{footer.copyright}</p>
            <ul className="flex gap-4">
              {LEGAL_NAV.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="hover:text-primary-foreground hover:underline">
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
