import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Paginator } from "@/components/shared/MediaControls";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { filled } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Visionneuse plein écran d'une série de photos (clavier : flèches gauche et droite). */
export function Lightbox({
  title,
  photos,
  open,
  onOpenChange,
  startAt = 0,
}: {
  title: string;
  photos: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  startAt?: number;
}) {
  const [index, setIndex] = useState(startAt);
  useEffect(() => setIndex(startAt), [startAt, open]);
  // Sans `DialogTrigger`, Radix ne sait pas où rendre le focus : on retient la photo ou la carte ouverte.
  const returnFocus = useRef<HTMLElement | null>(null);

  const go = (delta: number) =>
    setIndex((current) => (current + delta + photos.length) % photos.length);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-5xl border-none bg-black/95 p-4 text-white sm:p-6"
        onOpenAutoFocus={() => {
          returnFocus.current = document.activeElement as HTMLElement | null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocus.current?.focus();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(1);
          if (event.key === "ArrowLeft") go(-1);
        }}
      >
        <DialogTitle className="text-white">{title}</DialogTitle>
        <DialogDescription className="text-white/70">
          Photo {index + 1} sur {photos.length}
        </DialogDescription>
        {photos[index] && (
          <img
            src={photos[index]}
            alt={`${title}, photo ${index + 1}`}
            className="max-h-[70vh] w-full rounded-xl object-contain"
          />
        )}
        {photos.length > 1 && (
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Photo précédente"
              className="rounded-full bg-white/10 p-3 hover:bg-white/20"
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Photo suivante"
              className="rounded-full bg-white/10 p-3 hover:bg-white/20"
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Une photo de la grille : son adresse, et la légende lue par les lecteurs d'écran (l'album, par exemple). */
export type GridPhoto = string | { src: string; caption?: string | undefined };

const COLUMNS = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
} as const;

const ASPECTS = { "4/3": "aspect-[4/3]", square: "aspect-square" } as const;

/**
 * Grille de photos cliquables, ouvertes dans la visionneuse sur toute la liste (Actualités, Projets, accueil,
 * Médiathèque). `perPage` ajoute une pagination ; pour revenir à la première page quand la liste change
 * (filtre), donner une `key` à la grille.
 */
export function PhotoGrid({
  title,
  photos,
  columns = 3,
  aspect = "4/3",
  perPage,
  className,
}: {
  /** Titre de la visionneuse. */
  title: string;
  photos: readonly GridPhoto[];
  columns?: keyof typeof COLUMNS;
  aspect?: keyof typeof ASPECTS;
  perPage?: number | undefined;
  className?: string | undefined;
}) {
  const [page, setPage] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);
  if (photos.length === 0) return null;

  const items = photos.map((photo) => (typeof photo === "string" ? { src: photo } : photo));
  const size = perPage ?? items.length;
  const pages = Math.max(1, Math.ceil(items.length / size));
  const first = page * size;

  return (
    <div className={className}>
      <ul className={cn("grid gap-4", COLUMNS[columns])}>
        {items.slice(first, first + size).map((photo, offset) => {
          const index = first + offset;
          return (
            <li key={`${photo.src}-${index}`}>
              <button
                type="button"
                onClick={() => setOpened(index)}
                aria-label={`Agrandir la photo ${index + 1} sur ${items.length}${
                  filled(photo.caption) ? ` : ${photo.caption}` : ""
                }`}
                className="block w-full overflow-hidden rounded-2xl ring-1 ring-border/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
              >
                <img
                  src={photo.src}
                  alt=""
                  loading="lazy"
                  className={cn(
                    "w-full object-cover transition duration-500 motion-safe:hover:scale-105",
                    ASPECTS[aspect],
                  )}
                />
              </button>
            </li>
          );
        })}
      </ul>
      {perPage && <Paginator page={page} pages={pages} onChange={setPage} label="photos" />}
      {opened !== null && (
        <Lightbox
          title={title}
          photos={items.map((photo) => photo.src)}
          startAt={opened}
          open
          onOpenChange={(open) => !open && setOpened(null)}
        />
      )}
    </div>
  );
}
