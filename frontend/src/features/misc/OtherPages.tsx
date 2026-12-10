import { useState } from "react";

import { AlbumCard, PressCard } from "@/components/cards";
import { PageHero, type HeroContent } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { EmptyState } from "@/components/shared/blocks";
import { FaqList } from "@/components/shared/FaqList";
import { Container, Section } from "@/components/shared/layout";
import { Lightbox } from "@/components/shared/PhotoGallery";
import { Paragraphs } from "@/components/shared/Prose";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Album, Faq, FaqScope, PressArticle, PublicPage } from "@/lib/api/types";
import { filled, sectionOf } from "@/lib/content";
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
        <h2 id="galerie" className="text-3xl font-extrabold text-brand-blue dark:text-foreground">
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
          <h2 id="presse" className="text-3xl font-extrabold text-brand-blue dark:text-foreground">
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
                className="mb-5 text-2xl font-bold text-brand-blue dark:text-foreground"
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
