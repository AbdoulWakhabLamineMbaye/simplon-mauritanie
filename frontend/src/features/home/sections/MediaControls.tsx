import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Pagination compacte de la galerie et de la revue de presse (maquette) : « 1/4 », flèches et numéros.
 * Le bouton de la page en cours porte `aria-current`, et les flèches restent focalisables en bout de liste.
 */
export function Paginator({
  page,
  pages,
  onChange,
  label,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  /** Ce qui est paginé, pour les lecteurs d'écran : « photos », « articles de presse ». */
  label: string;
}) {
  if (pages < 2) return null;
  const go = (next: number) => onChange(Math.min(Math.max(next, 0), pages - 1));
  const arrow =
    "flex size-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition hover:text-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent aria-disabled:pointer-events-none aria-disabled:opacity-40";

  return (
    <nav
      aria-label={`Pages des ${label}`}
      className="mt-5 flex flex-wrap items-center gap-1.5 text-xs"
    >
      <button
        type="button"
        aria-label={`Page précédente des ${label}`}
        aria-disabled={page === 0}
        onClick={page === 0 ? undefined : () => go(page - 1)}
        className={arrow}
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>
      {/* « 1/4 » à l'écran, mais « Page 1 sur 4 » pour les lecteurs d'écran (pas « un quart »). */}
      <span role="status" className="px-1 text-muted-foreground">
        <span aria-hidden="true">
          {page + 1}/{pages}
        </span>
        <span className="sr-only">
          Page {page + 1} sur {pages}
        </span>
      </span>
      {Array.from({ length: pages }, (_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`Page ${index + 1}`}
          aria-current={index === page ? "page" : undefined}
          onClick={() => go(index)}
          className={cn(
            "flex size-7 items-center justify-center rounded-md font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent",
            index === page
              ? "bg-brand-accent text-white"
              : "text-muted-foreground hover:text-brand-accent",
          )}
        >
          {index + 1}
        </button>
      ))}
      <button
        type="button"
        aria-label={`Page suivante des ${label}`}
        aria-disabled={page === pages - 1}
        onClick={page === pages - 1 ? undefined : () => go(page + 1)}
        className={arrow}
      >
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
    </nav>
  );
}

/** Pastilles de filtre (« Tous », catégories) : une seule active, annoncée par `aria-pressed`. */
export function FilterPills({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="mt-4 flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent",
            option === value
              ? "border-brand-accent bg-brand-accent text-white"
              : "border-border bg-card text-muted-foreground hover:border-brand-accent hover:text-brand-accent",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
