import { ExternalLink } from "lucide-react";
import { useId, useState } from "react";

import { Section } from "@/components/shared/layout";
import { FilterPills, Paginator } from "@/components/shared/MediaControls";
import { Lightbox } from "@/components/shared/PhotoGallery";
import type { Album, PressArticle, PublicPage } from "@/lib/api/types";
import { filled, sectionOf } from "@/lib/content";
import { formatDate } from "@/lib/format";

const ALL = "Tous";
const PHOTOS_PER_PAGE = 6;
const PRESS_PER_PAGE = 5;

type MediaContent = { galleryTitle?: string | undefined; pressTitle?: string | undefined };

/**
 * Accueil › « Galerie » et « Pressbook » (Pages › Accueil › Galerie et presse), côte à côte : les photos des
 * albums filtrées par catégorie (6 par page, visionneuse au clic) et la revue de presse filtrée par média
 * (5 par page). Une colonne vide ne s'affiche pas.
 */
export function MediaSection({
  page,
  albums,
  pressArticles,
}: {
  page: PublicPage | null;
  albums: Album[];
  pressArticles: PressArticle[];
}) {
  const content = sectionOf<MediaContent>(page, "media");
  const hasPhotos = albums.some((album) => album.photos.length > 0);
  if (!content || (!hasPhotos && pressArticles.length === 0)) return null;

  return (
    <Section className="py-12 lg:py-16">
      <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr]">
        {hasPhotos && (
          <Gallery
            title={filled(content.galleryTitle) ? content.galleryTitle : "Galerie"}
            albums={albums}
          />
        )}
        {pressArticles.length > 0 && (
          <Pressbook
            title={filled(content.pressTitle) ? content.pressTitle : "Pressbook"}
            articles={pressArticles}
          />
        )}
      </div>
    </Section>
  );
}

function Gallery({ title, albums }: { title: string; albums: Album[] }) {
  const id = useId();
  const [category, setCategory] = useState(ALL);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const categories = [ALL, ...new Set(albums.map((album) => album.category).filter(filled))];
  const photos = albums
    .filter((album) => category === ALL || album.category === category)
    .flatMap((album) => album.photos.map((src) => ({ src, alt: album.title })));
  const pages = Math.max(1, Math.ceil(photos.length / PHOTOS_PER_PAGE));
  const visible = photos.slice(page * PHOTOS_PER_PAGE, (page + 1) * PHOTOS_PER_PAGE);

  return (
    <section aria-labelledby={`${id}-titre`}>
      <h2 id={`${id}-titre`} className="text-2xl font-bold text-brand-blue dark:text-foreground">
        {title}
      </h2>
      {categories.length > 2 && (
        <FilterPills
          label="Filtrer les photos par catégorie"
          options={categories}
          value={category}
          onChange={(next) => {
            setCategory(next);
            setPage(0);
          }}
        />
      )}
      <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {visible.map((photo, index) => (
          <li key={`${photo.src}-${index}`}>
            <button
              type="button"
              onClick={() => setOpen(page * PHOTOS_PER_PAGE + index)}
              aria-label={`Agrandir la photo : ${photo.alt}`}
              className="block w-full overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
            >
              <img
                src={photo.src}
                alt=""
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition duration-500 hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>
      <Paginator page={page} pages={pages} onChange={setPage} label="photos" />
      <Lightbox
        title={title}
        photos={photos.map((photo) => photo.src)}
        open={open !== null}
        onOpenChange={(next) => !next && setOpen(null)}
        startAt={open ?? 0}
      />
    </section>
  );
}

function Pressbook({ title, articles }: { title: string; articles: PressArticle[] }) {
  const id = useId();
  const [outlet, setOutlet] = useState(ALL);
  const [page, setPage] = useState(0);
  const outlets = [ALL, ...new Set(articles.map((article) => article.outlet).filter(filled))];
  const shown = articles.filter((article) => outlet === ALL || article.outlet === outlet);
  const pages = Math.max(1, Math.ceil(shown.length / PRESS_PER_PAGE));
  const visible = shown.slice(page * PRESS_PER_PAGE, (page + 1) * PRESS_PER_PAGE);

  return (
    <section aria-labelledby={`${id}-titre`}>
      <h2 id={`${id}-titre`} className="text-2xl font-bold text-brand-blue dark:text-foreground">
        {title}
      </h2>
      {outlets.length > 2 && (
        <FilterPills
          label="Filtrer la presse par média"
          options={outlets}
          value={outlet}
          onChange={(next) => {
            setOutlet(next);
            setPage(0);
          }}
        />
      )}
      <ul className="mt-5 space-y-3">
        {visible.map((article) => (
          <li key={article.id}>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group/press block rounded-2xl bg-card px-4 py-3 shadow-[0_10px_30px_-22px_rgba(0,0,0,0.45)] ring-1 ring-border/60 transition hover:ring-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent dark:bg-background"
            >
              <span className="flex flex-wrap items-center gap-2 text-xs">
                {filled(article.outlet) && (
                  <span className="font-bold text-primary dark:text-foreground">
                    {article.outlet}
                  </span>
                )}
                {article.publishedOn && (
                  <time dateTime={article.publishedOn} className="text-muted-foreground">
                    {formatDate(article.publishedOn, "short")}
                  </time>
                )}
              </span>
              <span className="mt-1 flex items-start justify-between gap-3 text-sm font-semibold text-brand-blue group-hover/press:text-brand-accent dark:text-foreground">
                {article.title}
                <ExternalLink aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              </span>
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          </li>
        ))}
      </ul>
      <Paginator page={page} pages={pages} onChange={setPage} label="articles de presse" />
    </section>
  );
}
