import { Play } from "lucide-react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { videoSource } from "@/lib/video";

/** Lecteur d'une vidéo du back-office (YouTube, Vimeo ou fichier), dans une fenêtre par-dessus la page. */
export function VideoDialog({
  url,
  title,
  open,
  onOpenChange,
}: {
  url: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const source = videoSource(url);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl overflow-hidden border-0 bg-black p-0 sm:rounded-2xl">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {open &&
          (source.type === "embed" ? (
            <iframe
              src={source.src}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="aspect-video w-full"
            />
          ) : (
            <video src={source.src} controls autoPlay className="aspect-video w-full" />
          ))}
      </DialogContent>
    </Dialog>
  );
}

/** Bouton rond « Voir la vidéo » : pastille blanche, triangle rouge et onde qui pulse. */
export function PlayVideoButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group/play inline-flex items-center gap-3 rounded-full font-heading text-lg font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-black"
    >
      <span className="relative flex size-14 shrink-0 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-white/50 motion-safe:animate-[banner-pulse_1.5s_ease-out_infinite]"
        />
        <span className="relative flex size-14 items-center justify-center rounded-full bg-white text-brand-accent shadow-lg transition duration-300 group-hover/play:scale-110 group-hover/play:bg-brand-accent group-hover/play:text-white">
          <Play aria-hidden="true" className="ml-0.5 size-5 fill-current" />
        </span>
      </span>
      Voir la vidéo
    </button>
  );
}
