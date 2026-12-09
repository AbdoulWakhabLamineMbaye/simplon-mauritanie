import { useNavigate } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { ArticleSpotlightCard } from "@/components/cards";
import { MissingContent } from "@/components/layout/DetailHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import { EmptyState } from "@/components/shared/blocks";
import { Container, Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { PageNumbers } from "@/components/shared/PageNumbers";
import { PhotoGrid } from "@/components/shared/PhotoGallery";
import { RichText } from "@/components/shared/Prose";
import { SmartLink } from "@/components/shared/SmartLink";
import type { Article, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

import { OtherArticles } from "./components";

const PARENT = { to: "/actualites", label: "Actualités" };

/** Actualités par page (trois colonnes, deux lignes). */
const NEWS_PER_PAGE = 6;

export interface NewsSearch {
  rubrique?: string | undefined;
  page?: number | undefined;
}

/**
 * Actualités, d'après la maquette : bandeau rouge incliné (Pages › Actualités › Bannière), filtres par
 * catégorie, cartes et pagination. La catégorie et la page sont dans l'adresse (`?rubrique=`, `?page=`) :
 * un lien partagé ou le bouton Précédent restituent la même liste.
 */
export function NewsPage({
  page,
  articles,
  search,
}: {
  page: PublicPage | null;
  articles: Article[];
  search: NewsSearch;
}) {
  const navigate = useNavigate();
  const hero = sectionOf<Heading>(page, "hero");
  const categories = [...new Set(articles.map((article) => article.category).filter(filled))];
  const category = categories.includes(search.rubrique ?? "") ? search.rubrique : undefined;
  const filtered = category
    ? articles.filter((article) => article.category === category)
    : articles;
  const pages = Math.max(1, Math.ceil(filtered.length / NEWS_PER_PAGE));
  const current = Math.min(Math.max(search.page ?? 1, 1), pages);
  const visible = filtered.slice((current - 1) * NEWS_PER_PAGE, current * NEWS_PER_PAGE);
  // Changer de catégorie revient à la première page. `keepScroll` : la position reste sur les filtres
  // (comme le catalogue des formations) ; changer de page remonte en haut de la liste.
  const go = (next: NewsSearch, keepScroll = false) =>
    void navigate({
      to: "/actualites",
      search: {
        ...(next.rubrique ? { rubrique: next.rubrique } : {}),
        ...(next.page && next.page > 1 ? { page: next.page } : {}),
      },
      ...(keepScroll ? { resetScroll: false } : {}),
    });

  return (
    <SiteLayout contactCta={false}>
      <SlantedHero title={filled(hero?.title) ? hero.title : "Actualités"} badge={hero?.eyebrow} />
      <Section className="py-12 lg:py-16">
        {categories.length > 1 && (
          <div
            role="group"
            aria-label="Filtrer les actualités par catégorie"
            className="mb-10 flex flex-wrap justify-center gap-2"
          >
            {[undefined, ...categories].map((item) => {
              const selected = item === category;
              return (
                <button
                  key={item ?? "toutes"}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => go({ rubrique: item }, true)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2",
                    selected
                      ? "border-brand-accent bg-brand-accent text-white"
                      : "border-border bg-card text-primary hover:border-brand-accent hover:text-brand-accent dark:text-foreground",
                  )}
                >
                  {item ?? "Toutes"}
                </button>
              );
            })}
          </div>
        )}

        {visible.length > 0 ? (
          <>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((article) => (
                <li key={article.id}>
                  <ArticleSpotlightCard article={article} as="h2" />
                </li>
              ))}
            </ul>
            <PageNumbers
              page={current}
              pages={pages}
              label="Pages des actualités"
              onChange={(next) => go({ rubrique: category, page: next })}
            />
          </>
        ) : (
          <EmptyState title="Aucune actualité publiée pour le moment" />
        )}
      </Section>
    </SiteLayout>
  );
}

/**
 * Article, d'après la maquette : bandeau rouge incliné (catégorie en pastille, titre), puis sur une colonne
 * la photo, le chapô, le corps, la galerie et le lien « Voir plus » facultatif ; enfin d'autres actualités,
 * sauf celle qu'on lit.
 */
export function ArticleDetailPage({
  article,
  articles = [],
}: {
  article: Article | null;
  /** Toutes les actualités publiées, pour proposer d'autres lectures. */
  articles?: Article[];
}) {
  if (!article) {
    return (
      <SiteLayout contactCta={false}>
        <MissingContent parent={PARENT} label="Actualité introuvable" />
      </SiteLayout>
    );
  }
  const lead = filled(article.subtitle) ? article.subtitle : article.excerpt;

  return (
    <SiteLayout contactCta={false}>
      <SlantedHero
        title={article.title}
        badge={filled(article.category) ? article.category : "Actualités"}
        back={{ to: "/actualites", label: "Toutes les actualités" }}
      >
        {article.publishedAt && (
          <p className="mt-5 text-sm font-semibold text-white/85">
            Publié le <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
          </p>
        )}
      </SlantedHero>

      <Container className="max-w-3xl py-12 lg:py-16">
        <article>
          {article.coverImageUrl && (
            <MediaImage
              src={article.coverImageUrl}
              alt=""
              eager
              className="aspect-[16/9] w-full rounded-2xl shadow-[0_24px_50px_-30px_rgba(0,0,0,0.5)]"
            />
          )}
          {filled(lead) && (
            <p className="mt-8 text-xl font-semibold leading-9 text-muted-foreground sm:text-2xl">
              {lead}
            </p>
          )}
          <RichText blocks={article.content} className="mt-6" />
          {article.gallery.length > 0 && (
            <div className="mt-10">
              <PhotoGrid title={article.title} photos={article.gallery} columns={2} />
            </div>
          )}
          {filled(article.linkUrl) && (
            <SmartLink
              href={article.linkUrl}
              className="group/more mt-10 inline-flex items-center gap-2 focus-visible:outline-none"
            >
              <span className="inline-flex h-11 items-center rounded-full bg-brand-accent px-6 font-bold text-white transition group-hover/more:bg-brand-accent-strong group-focus-visible/more:ring-2 group-focus-visible/more:ring-brand-accent group-focus-visible/more:ring-offset-2">
                {filled(article.linkLabel) ? article.linkLabel : "Voir plus"}
              </span>
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-full bg-brand-accent text-white transition group-hover/more:rotate-45 group-hover/more:bg-brand-accent-strong"
              >
                <ArrowUpRight className="size-5" />
              </span>
            </SmartLink>
          )}
        </article>
      </Container>
      <OtherArticles current={article} articles={articles} />
    </SiteLayout>
  );
}
