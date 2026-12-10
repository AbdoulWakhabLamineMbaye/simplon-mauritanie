import { Clock } from "lucide-react";

import { ContactForm } from "@/components/forms/ContactForm";
import { SimplonLogo } from "@/components/layout/SimplonLogo";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import { Container } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";
import { useSiteSettings } from "@/lib/site-settings";

import { ContactInfoCards, ContactMap } from "./components";

interface Centre {
  name: string;
  address: string;
  city: string;
  phone?: string;
  email?: string;
  openingHours?: string;
  mapUrl?: string;
}

/**
 * Page Contact (maquette Simplon Sénégal) : bandeau rouge, en-tête, cartes Adresse / Téléphones / E-mail,
 * image et formulaire côte à côte, puis carte. Textes : back-office (Pages › Contact) ; coordonnées : réglages
 * du site (pied de page), complétés par le premier centre.
 */
export function ContactPage({ page }: { page: PublicPage | null }) {
  const { footer, identity } = useSiteSettings();
  const hero = sectionOf<Heading & { imageUrl?: string }>(page, "hero");
  const form = sectionOf<
    Heading & {
      formTitle?: string;
      visualText?: string;
      subjects?: { label: string }[];
      successMessage?: string;
    }
  >(page, "form");
  const centre = sectionOf<Heading & { items?: Centre[] }>(page, "centres")?.items?.[0];

  const address = filled(footer.address)
    ? footer.address
    : centre && [centre.address, centre.city].filter(filled).join(", ");
  const openingHours = filled(footer.openingHours) ? footer.openingHours : centre?.openingHours;

  return (
    <SiteLayout contactCta={false}>
      <SlantedHero
        title={filled(hero?.title) ? hero.title : "Contactez-nous"}
        badge={hero?.eyebrow}
      />

      <Container className="py-16 lg:py-20">
        <SectionHeading
          heading={form ?? { title: "Une question ? Contactez-nous !" }}
          variant="display"
          align="center"
          className="[&_h2]:text-3xl [&_h2]:sm:text-4xl [&_h2]:lg:text-5xl"
        />
        <ContactInfoCards
          details={{
            address: address || "",
            phones: [...new Set([footer.phone, footer.phoneSecondary, centre?.phone ?? ""])],
            email: filled(footer.email) ? footer.email : (centre?.email ?? ""),
          }}
        />

        <div className="mx-auto mt-14 grid max-w-6xl gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Visuel : l'image du bandeau (back-office), sinon un panneau aux couleurs de la charte. */}
          {filled(hero?.imageUrl) ? (
            <img
              src={hero.imageUrl}
              alt=""
              className="h-full min-h-72 w-full rounded-3xl object-cover shadow-[0_24px_50px_-30px_rgba(0,0,0,0.45)]"
            />
          ) : (
            <div className="relative isolate flex min-h-72 flex-col justify-between overflow-hidden rounded-3xl bg-primary p-8 text-white shadow-[0_24px_50px_-30px_rgba(0,0,0,0.45)] sm:p-10">
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:18px_18px]"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-24 -right-16 -z-10 size-80 rounded-full bg-brand-accent/40 blur-3xl"
              />
              <SimplonLogo variant="white" title={identity.siteName} className="h-12 w-fit" />
              <div>
                <p className="font-heading text-2xl font-extrabold leading-tight sm:text-3xl">
                  {filled(form?.visualText)
                    ? form.visualText
                    : "Une équipe à votre écoute, pour vos projets numériques."}
                </p>
                {filled(openingHours) && (
                  <p className="mt-5 flex items-center gap-2 text-sm text-white/80">
                    <Clock aria-hidden="true" className="size-4 text-brand-green" />
                    {openingHours}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="rounded-3xl bg-ice p-6 ring-1 ring-border/70 dark:bg-card sm:p-8">
            <h3 className="mb-6 font-heading text-xl font-bold text-brand-blue dark:text-foreground sm:text-2xl">
              {filled(form?.formTitle) ? form.formTitle : "Contactez-nous selon votre besoin"}
            </h3>
            <ContactForm
              subjects={(form?.subjects ?? []).map((subject) => subject.label)}
              successMessage={form?.successMessage || "Votre message est bien envoyé."}
            />
          </div>
        </div>
      </Container>

      <ContactMap mapUrl={centre?.mapUrl} label={address || identity.siteName} />
    </SiteLayout>
  );
}
