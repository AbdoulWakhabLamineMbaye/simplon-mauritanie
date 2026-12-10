import { useId, useState } from "react";

import { AlbumCard } from "@/components/cards";
import { EmptyState } from "@/components/shared/blocks";
import { Section } from "@/components/shared/layout";
import { FilterPills, Paginator } from "@/components/shared/MediaControls";
import { Lightbox } from "@/components/shared/PhotoGallery";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Album } from "@/lib/api/types";
import { filled, type Heading } from "@/lib/content";

const ALL = "Tous";
const PHOTOS_PER_PAGE = 12;

/** Ce que la visionneuse montre : un album (« Tous ») ou les photos de la catégorie, à partir de `startAt`. */
type Viewer = { title: string; photos: string[]; startAt: number };

/**
 * Médiathèque › « Galerie » (Pages › Médiathèque › Galerie) : pastilles « Tous » et catégories. « Tous »
 * montre les albums ; une catégorie montre toutes les photos de ses albums en grille (12 par page). Un clic
 * ouvre la visionneuse.
 */
export function GallerySection({
  heading,
  albums,
}: {
  heading: Heading | undefined;
  albums: Album[];
}) {
  const id = useId();
  const [category, setCategory] = useState(ALL);
  const [page, setPage] = useState(0);
  const [viewer, setViewer] = useState<Viewer | null>(null);

  const withPhotos = albums.filter((album) => album.photos.length > 0);
  const categories = [...new Set(withPhotos.map((album) => album.category).filter(filled))];
  const photos = withPhotos
    .filter((album) => album.category === category)
    .flatMap((album) => album.photos.map((src) => ({ src, alt: album.title })));
  const pages = Math.max(1, Math.ceil(photos.length / PHOTOS_PER_PAGE));
  const visible = photos.slice(page * PHOTOS_PER_PAGE, (page + 1) * PHOTOS_PER_PAGE);
  const all = category === ALL;

  return (
    <Section labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <SectionHeading
        id={`${id}-titre`}
        heading={{ ...heading, title: filled(heading?.title) ? heading.title : "Galerie" }}
      />
      {withPhotos.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="Aucun album publié pour le moment" />
        </div>
      ) : (
        <>
          {categories.length > 0 && (
            <FilterPills
              label="Filtrer la galerie par catégorie"
              options={[ALL, ...categories]}
              value={category}
              onChange={(next) => {
                setCategory(next);
                setPage(0);
              }}
            />
          )}
          <p role="status" className="mt-6 text-sm text-muted-foreground">
            {all
              ? plural(withPhotos.length, "album")
              : `${plural(photos.length, "photo")} · ${category}`}
          </p>

          {all ? (
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {withPhotos.map((album) => (
                <AlbumCard
                  key={album.id}
                  album={album}
                  onOpen={(opened) =>
                    setViewer({ title: opened.title, photos: opened.photos, startAt: 0 })
                  }
                />
              ))}
            </div>
          ) : (
            <>
              <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {visible.map((photo, index) => (
                  <li key={`${photo.src}-${index}`}>
                    <button
                      type="button"
                      onClick={() =>
                        setViewer({
                          title: category,
                          photos: photos.map((item) => item.src),
                          startAt: page * PHOTOS_PER_PAGE + index,
                        })
                      }
                      aria-label={`Agrandir la photo : ${photo.alt}`}
                      className="block w-full overflow-hidden rounded-2xl ring-1 ring-border/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
                    >
                      <img
                        src={photo.src}
                        alt=""
                        loading="lazy"
                        className="aspect-square w-full object-cover transition duration-500 motion-safe:hover:scale-105"
                      />
                    </button>
                  </li>
                ))}
              </ul>
              <Paginator page={page} pages={pages} onChange={setPage} label="photos" />
            </>
          )}
        </>
      )}
      {viewer && (
        <Lightbox
          title={viewer.title}
          photos={viewer.photos}
          startAt={viewer.startAt}
          open
          onOpenChange={(open) => !open && setViewer(null)}
        />
      )}
    </Section>
  );
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count > 1 ? "s" : ""}`;
}
