import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import type { CarouselApi } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

/**
 * Boutons ronds « précédent / suivant » d'un carrousel, à placer où l'on veut (en-tête de section…).
 * Ils se désactivent en bout de liste et disparaissent quand tout tient à l'écran.
 */
export function CarouselNav({
  api,
  label,
  className,
}: {
  api: CarouselApi | undefined;
  /** Ce qui défile, pour les lecteurs d'écran : « formations », « projets »… */
  label: string;
  className?: string;
}) {
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    if (!api) return;
    const update = () => {
      setCanPrev(api.canScrollPrev());
      setCanNext(api.canScrollNext());
    };
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  if (!canPrev && !canNext) return null;

  const buttonClass =
    "flex size-10 items-center justify-center rounded-full bg-card text-primary shadow-[0_8px_22px_-12px_rgba(0,0,0,0.35)] ring-1 ring-border transition duration-300 hover:bg-brand-accent hover:text-white hover:ring-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent disabled:pointer-events-none disabled:opacity-40 dark:text-foreground lg:size-11";
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <button
        type="button"
        onClick={() => api?.scrollPrev()}
        disabled={!canPrev}
        aria-label={`Faire défiler les ${label} vers la gauche`}
        className={buttonClass}
      >
        <ChevronLeft aria-hidden="true" className="size-4 lg:size-5" strokeWidth={2.5} />
      </button>
      <button
        type="button"
        onClick={() => api?.scrollNext()}
        disabled={!canNext}
        aria-label={`Faire défiler les ${label} vers la droite`}
        className={buttonClass}
      >
        <ChevronRight aria-hidden="true" className="size-4 lg:size-5" strokeWidth={2.5} />
      </button>
    </div>
  );
}
