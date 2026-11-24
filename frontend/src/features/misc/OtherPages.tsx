import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";

import { AlbumCard, PressCard } from "@/components/cards";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHero, type HeroContent } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { EmptyState } from "@/components/shared/blocks";
import { FaqList } from "@/components/shared/FaqList";
import { Container, Section } from "@/components/shared/layout";
import { Lightbox } from "@/components/shared/PhotoGallery";
import { Paragraphs } from "@/components/shared/Prose";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Album, Faq, FaqScope, PressArticle, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Médiathèque : albums photo (filtrables par rubrique, visionneuse) et revue de presse. */
export function MediaPage({
  page,
  albums,
  press,
}: {
  page: PublicPage | null;
  albums: Album[];
  press: PressArticle[];
}) {
  const [category, setCategory] = useState<string | null>(null);
  const [opened, setOpened] = useState<Album | null>(null);
  const categories = [...new Set(albums.map((album) => album.category).filter(filled))];
  const visible = category ? albums.filter((album) => album.category === category) : albums;
  const chip = (selected: boolean) =>
    cn(
      "rounded-full px-5 py-2 text-sm font-bold transition",
      selected
        ? "bg-primary text-primary-foreground dark:bg-brand-green dark:text-primary-foreground"
        : "bg-card hover:bg-brand-accent-soft",
    );

  return (
    <SiteLayout>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="Médiathèque" />
      <Section labelledBy="galerie">
        <h2 id="galerie" className="text-3xl font-extrabold text-primary dark:text-foreground">
          Galerie
        </h2>
        {categories.length > 1 && (
          <div role="group" aria-label="Filtrer la galerie" className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              aria-pressed={category === null}
              className={chip(category === null)}
              onClick={() => setCategory(null)}
            >
              Tout
            </button>
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                className={chip(category === item)}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        )}
        <div className="mt-10">
          {visible.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((album) => (
                <AlbumCard key={album.id} album={album} onOpen={setOpened} />
              ))}
            </div>
          ) : (
            <EmptyState title="Aucun album publié pour le moment" />
          )}
        </div>
        {opened && (
          <Lightbox
            title={opened.title}
            photos={opened.photos}
            open
            onOpenChange={(open) => !open && setOpened(null)}
          />
        )}
      </Section>
      {press.length > 0 && (
        <Section tone="muted" labelledBy="presse">
          <h2 id="presse" className="text-3xl font-extrabold text-primary dark:text-foreground">
            Revue de presse
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {press.map((article) => (
              <PressCard key={article.id} article={article} />
            ))}
          </div>
        </Section>
      )}
    </SiteLayout>
  );
}

const SCOPE_TITLES: Record<FaqScope, string> = {
  general: "Questions générales",
  trainings: "Formations",
  intakes: "Rentrées et candidatures",
  solutions: "Nos solutions",
  partnerships: "Partenariats",
};

/** Toutes les questions fréquentes, regroupées par rubrique. */
export function FaqPage({ page, faqs }: { page: PublicPage | null; faqs: Faq[] }) {
  const scopes = (Object.keys(SCOPE_TITLES) as FaqScope[]).filter((scope) =>
    faqs.some((faq) => faq.scope === scope),
  );
  return (
    <SiteLayout>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="Questions fréquentes" />
      <Container className="max-w-4xl space-y-12 py-16">
        {scopes.length > 0 ? (
          scopes.map((scope) => (
            <section key={scope} aria-labelledby={`faq-${scope}`}>
              <h2
                id={`faq-${scope}`}
                className="mb-5 text-2xl font-bold text-primary dark:text-foreground"
              >
                {SCOPE_TITLES[scope]}
              </h2>
              <FaqList faqs={faqs} scope={scope} />
            </section>
          ))
        ) : (
          <EmptyState
            title="Aucune question publiée pour le moment"
            text="Une question ? Écrivez-nous depuis la page Contact."
          />
        )}
      </Container>
    </SiteLayout>
  );
}

interface Centre {
  name: string;
  address: string;
  city: string;
  phone?: string;
  email?: string;
  openingHours?: string;
  mapUrl?: string;
}

/** Contact : formulaire (sujets du back-office) et adresses des centres. */
export function ContactPage({ page }: { page: PublicPage | null }) {
  const form = sectionOf<Heading & { subjects?: { label: string }[]; successMessage?: string }>(
    page,
    "form",
  );
  const centres = sectionOf<Heading & { items?: Centre[] }>(page, "centres");
  return (
    <SiteLayout contactCta={false}>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="Contact" />
      <Container className="grid gap-12 py-16 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <SectionHeading heading={form ?? { title: "Écrivez-nous" }} />
          <div className="mt-8 rounded-3xl border border-border bg-card p-6 sm:p-8">
            <ContactForm
              subjects={(form?.subjects ?? []).map((subject) => subject.label)}
              successMessage={form?.successMessage || "Votre message est bien envoyé."}
            />
          </div>
        </div>
        {centres && (
          <aside>
            <SectionHeading heading={centres} />
            <ul className="mt-8 space-y-5">
              {(centres.items ?? []).map((centre) => (
                <li
                  key={centre.name + centre.city}
                  className="rounded-3xl border border-border bg-card p-6"
                >
                  <h3 className="text-lg font-bold text-primary dark:text-foreground">
                    {centre.name}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                    <li className="flex gap-2">
                      <MapPin
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-brand-accent"
                      />
                      {centre.address}, {centre.city}
                    </li>
                    {filled(centre.phone) && (
                      <li className="flex gap-2">
                        <Phone
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-brand-accent"
                        />
                        <a
                          href={`tel:${centre.phone.replace(/\s/g, "")}`}
                          className="hover:underline"
                        >
                          {centre.phone}
                        </a>
                      </li>
                    )}
                    {filled(centre.email) && (
                      <li className="flex gap-2">
                        <Mail
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-brand-accent"
                        />
                        <a href={`mailto:${centre.email}`} className="hover:underline">
                          {centre.email}
                        </a>
                      </li>
                    )}
                    {filled(centre.openingHours) && (
                      <li className="flex gap-2">
                        <Clock
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-brand-accent"
                        />
                        {centre.openingHours}
                      </li>
                    )}
                  </ul>
                  {filled(centre.mapUrl) && (
                    <a
                      href={centre.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex text-sm font-bold text-primary underline-offset-4 hover:underline dark:text-brand-green"
                    >
                      Voir sur la carte
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </Container>
    </SiteLayout>
  );
}

/** Mentions légales ou politique de confidentialité (Pages légales du back-office). */
export function LegalPage({
  section,
  fallbackTitle,
}: {
  section: { title?: string; content?: string } | undefined;
  fallbackTitle: string;
}) {
  return (
    <SiteLayout contactCta={false}>
      <PageHero hero={{ title: section?.title || fallbackTitle }} fallbackTitle={fallbackTitle} />
      <Container className="max-w-3xl py-16">
        <Paragraphs text={section?.content} />
      </Container>
    </SiteLayout>
  );
}
