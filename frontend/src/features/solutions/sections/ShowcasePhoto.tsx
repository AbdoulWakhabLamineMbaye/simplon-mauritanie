import { MediaImage } from "@/components/shared/MediaImage";
import { filled } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * Photo d'une offre (maquette « Nos solutions ») : coins arrondis, rond coloré en décor derrière un coin, et
 * vignette blanche avec le logo et sa légende, à cheval sur un coin bas de la photo.
 *  - `side` : coin du décor et de la vignette (« left » : décor en haut à gauche, vignette en bas à droite) ;
 *  - `tone` : couleur du rond décoratif (rose de la charte ou vert d'eau).
 */
export function ShowcasePhoto({
  imageUrl,
  logoUrl,
  logoAlt,
  caption,
  side = "left",
  tone = "accent",
  className,
}: {
  imageUrl?: string | undefined;
  logoUrl?: string | undefined;
  logoAlt: string;
  caption?: string | undefined;
  side?: "left" | "right";
  tone?: "accent" | "green";
  className?: string;
}) {
  const hasCard = filled(logoUrl) || filled(caption);
  return (
    <div className={cn("relative isolate pb-10", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "absolute -top-6 -z-10 size-32 rounded-full sm:size-40",
          side === "left" ? "-left-6" : "-right-6 lg:left-auto",
          tone === "accent" ? "bg-brand-accent-soft" : "bg-brand-green-soft",
        )}
      />
      <MediaImage
        src={imageUrl}
        alt=""
        className="aspect-[5/4] w-full rounded-[1.75rem] shadow-[0_30px_60px_-35px_rgba(0,0,0,0.55)]"
      />
      {hasCard && (
        <div
          className={cn(
            "absolute bottom-0 w-60 rounded-2xl bg-white p-4 shadow-[0_20px_45px_-25px_rgba(0,0,0,0.45)] sm:w-64",
            side === "left" ? "right-4 sm:-right-4" : "left-4 sm:-left-4 lg:left-auto lg:-right-4",
          )}
        >
          {filled(logoUrl) && (
            <img src={logoUrl} alt={logoAlt} className="h-14 w-auto max-w-full object-contain" />
          )}
          {filled(caption) && (
            <p className="mt-2 text-xs font-semibold leading-5 text-primary">{caption}</p>
          )}
        </div>
      )}
    </div>
  );
}
