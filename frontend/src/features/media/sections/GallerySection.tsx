import { useId, useState } from "react";

import { AlbumCard } from "@/components/cards";
import { EmptyState } from "@/components/shared/blocks";
import { Section } from "@/components/shared/layout";
import { FilterPills } from "@/components/shared/MediaControls";
import { Lightbox, PhotoGrid } from "@/components/shared/PhotoGallery";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { Album } from "@/lib/api/types";
import { filled, type Heading } from "@/lib/content";
import { plural } from "@/lib/format";

const ALL = "Tous";
const PHOTOS_PER_PAGE = 12;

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
  const [opened, setOpened] = useState<Album | null>(null);

  const withPhotos = albums.filter((album) => album.photos.length > 0);
  const categories = [...new Set(withPhotos.map((album) => album.category).filter(filled))];
  const photos = withPhotos
    .filter((album) => album.category === category)
    .flatMap((album) => album.photos.map((src) => ({ src, caption: album.title })));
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
              onChange={setCategory}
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
                <AlbumCard key={album.id} album={album} onOpen={setOpened} />
              ))}
            </div>
          ) : (
            // `key` : une autre catégorie repart de la première page.
            <PhotoGrid
              key={category}
              title={category}
              photos={photos}
              columns={4}
              aspect="square"
              perPage={PHOTOS_PER_PAGE}
              className="mt-4"
            />
          )}
        </>
      )}
      {opened && (
        <Lightbox
          title={opened.title}
          photos={opened.photos}
          open
          onOpenChange={(open) => !open && setOpened(null)}
        />
      )}
    </Section>
  );
}
