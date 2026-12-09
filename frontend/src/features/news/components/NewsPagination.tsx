import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Pagination des actualités (maquette) : flèches et numéros ronds, la page en cours en rouge. La page en
 * cours porte `aria-current`, les flèches restent focalisables en bout de liste (`aria-disabled`), et les
 * numéros passent à la ligne sur petit écran.
 */
export function NewsPagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages < 2) return null;
  const round =
    "flex size-10 items-center justify-center rounded-full text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2";
  const arrow = cn(
    round,
    "border border-border bg-card text-primary hover:border-brand-accent hover:text-brand-accent aria-disabled:pointer-events-none aria-disabled:opacity-40 dark:text-foreground",
  );

  return (
    <nav aria-label="Pages des actualités" className="mt-10 flex flex-wrap justify-center gap-2">
      {/* Annoncé par les lecteurs d'écran à chaque changement de page. */}
      <p role="status" className="sr-only">
        Page {page} sur {pages}
      </p>
      <button
        type="button"
        aria-label="Page précédente"
        aria-disabled={page === 1}
        onClick={page === 1 ? undefined : () => onChange(page - 1)}
        className={arrow}
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>
      {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
        <button
          key={number}
          type="button"
          aria-label={`Page ${number}`}
          aria-current={number === page ? "page" : undefined}
          onClick={() => onChange(number)}
          className={cn(
            round,
            number === page
              ? "bg-brand-accent text-white shadow-[0_10px_24px_-12px_rgba(228,1,70,0.7)]"
              : "border border-border bg-card text-primary hover:border-brand-accent hover:text-brand-accent dark:text-foreground",
          )}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        aria-label="Page suivante"
        aria-disabled={page === pages}
        onClick={page === pages ? undefined : () => onChange(page + 1)}
        className={arrow}
      >
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
    </nav>
  );
}
