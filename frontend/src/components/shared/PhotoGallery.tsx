import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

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

  const go = (delta: number) =>
    setIndex((current) => (current + delta + photos.length) % photos.length);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-5xl border-none bg-black/95 p-4 text-white sm:p-6"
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

/** Grille de photos cliquables, ouvertes dans la visionneuse. `columns` : 2 ou 3 colonnes sur grand écran. */
export function PhotoGrid({
  title,
  photos,
  columns = 3,
}: {
  title: string;
  photos: string[];
  columns?: 2 | 3;
}) {
  const [opened, setOpened] = useState<number | null>(null);
  if (photos.length === 0) return null;
  return (
    <>
      <ul
        className={
          columns === 3 ? "grid grid-cols-2 gap-4 md:grid-cols-3" : "grid grid-cols-2 gap-4"
        }
      >
        {photos.map((photo, index) => (
          <li key={photo}>
            <button
              type="button"
              onClick={() => setOpened(index)}
              className="block w-full overflow-hidden rounded-2xl"
              aria-label={`Agrandir la photo ${index + 1}`}
            >
              <img
                src={photo}
                alt=""
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition duration-500 hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox
        title={title}
        photos={photos}
        open={opened !== null}
        onOpenChange={(open) => !open && setOpened(null)}
        startAt={opened ?? 0}
      />
    </>
  );
}
