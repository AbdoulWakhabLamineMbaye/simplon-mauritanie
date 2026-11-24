import { useNavigate } from "@tanstack/react-router";

import { ArticleCard } from "@/components/cards";
import { DetailHero, MissingContent } from "@/components/layout/DetailHero";
import { PageHero, type HeroContent } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { EmptyState } from "@/components/shared/blocks";
import { Container, Section } from "@/components/shared/layout";
import { PhotoGrid } from "@/components/shared/PhotoGallery";
import { RichText } from "@/components/shared/Prose";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Article, PublicPage } from "@/lib/api/types";
import { filled, sectionOf } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const PARENT = { to: "/actualites", label: "Actualités" };

/** Actualités, de la plus récente à la plus ancienne, filtrables par rubrique (`?rubrique=`). */
export function NewsPage({
  page,
  articles,
  category,
}: {
  page: PublicPage | null;
  articles: Article[];
  category: string | undefined;
}) {
  const navigate = useNavigate();
  const categories = [...new Set(articles.map((article) => article.category).filter(filled))];
  const visible = category ? articles.filter((article) => article.category === category) : articles;
  const chip = (selected: boolean) =>
    cn(
      "rounded-full px-5 py-2 text-sm font-bold transition",
      selected
        ? "bg-primary text-primary-foreground dark:bg-brand-green dark:text-primary-foreground"
        : "bg-card hover:bg-brand-accent-soft",
    );

  return (
    <SiteLayout>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="Actualités" />
      <Section>
        {categories.length > 1 && (
          <div
            role="group"
            aria-label="Filtrer par rubrique"
            className="mb-10 flex flex-wrap gap-3"
          >
            <button
              type="button"
              aria-pressed={!category}
              className={chip(!category)}
              onClick={() => void navigate({ to: "/actualites", search: {} })}
            >
              Toutes
            </button>
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                className={chip(category === item)}
                onClick={() => void navigate({ to: "/actualites", search: { rubrique: item } })}
              >
                {item}
              </button>
            ))}
          </div>
        )}
        {visible.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <EmptyState title="Aucune actualité publiée pour le moment" />
        )}
      </Section>
    </SiteLayout>
  );
}

/** Article : chapô, corps, galerie et lien « Voir plus » facultatif. */
export function ArticleDetailPage({
  article,
  related,
}: {
  article: Article | null;
  related: Article[];
}) {
  if (!article) {
    return (
      <SiteLayout contactCta={false}>
        <MissingContent parent={PARENT} label="Actualité introuvable" />
      </SiteLayout>
    );
  }
  const others = related.filter((item) => item.id !== article.id).slice(0, 3);
  return (
    <SiteLayout>
      <DetailHero
        parent={PARENT}
        title={article.title}
        eyebrow={[article.category, article.publishedAt ? formatDate(article.publishedAt) : ""]
          .filter(Boolean)
          .join(" · ")}
        subtitle={article.subtitle || article.excerpt}
        imageUrl={article.coverImageUrl}
      />
      <Container className="max-w-3xl py-16">
        <article>
          {filled(article.subtitle) && filled(article.excerpt) && (
            <p className="mb-8 text-xl font-semibold leading-9 text-primary dark:text-foreground">
              {article.excerpt}
            </p>
          )}
          <RichText blocks={article.content} />
          {filled(article.linkUrl) && (
            <CtaButton
              label={article.linkLabel || "Voir plus"}
              href={article.linkUrl}
              className="mt-10"
            />
          )}
        </article>
      </Container>
      {article.gallery.length > 0 && (
        <Container className="pb-16">
          <PhotoGrid title={article.title} photos={article.gallery} />
        </Container>
      )}
      {others.length > 0 && (
        <Section tone="muted">
          <h2 className="text-2xl font-bold text-primary dark:text-foreground">À lire aussi</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {others.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </Section>
      )}
    </SiteLayout>
  );
}
