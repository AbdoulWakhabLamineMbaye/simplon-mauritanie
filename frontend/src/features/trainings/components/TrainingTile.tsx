import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { Icon } from "@/components/shared/Icon";
import type { Training } from "@/lib/api/types";
import { filled } from "@/lib/content";

/**
 * Carte d'une formation (catalogue de la page Formations) : rond rouge avec l'icône, titre, résumé et trait
 * rouge. Au survol ou au focus clavier, elle passe en rouge et la flèche ↗ apparaît. Toute la carte est cliquable.
 */
export function TrainingTile({ training }: { training: Training }) {
  return (
    <article className="group relative flex h-full flex-col rounded-3xl bg-card p-8 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.35)] ring-1 ring-border/70 transition-colors duration-300 hover:bg-brand-accent hover:ring-brand-accent focus-within:bg-brand-accent focus-within:ring-brand-accent sm:p-10">
      <span
        aria-hidden="true"
        className="absolute right-6 top-6 flex size-14 scale-75 items-center justify-center rounded-full bg-white text-primary opacity-0 shadow-md transition duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-within:scale-100 group-focus-within:opacity-100"
      >
        <ArrowUpRight className="size-6" strokeWidth={2.5} />
      </span>

      <span
        aria-hidden="true"
        className="mx-auto flex size-24 items-center justify-center rounded-full bg-brand-accent text-white transition-colors duration-300 group-hover:bg-transparent group-focus-within:bg-transparent"
      >
        <Icon name={training.icon} className="size-10" />
      </span>

      <h3 className="mt-10 font-heading text-2xl font-bold text-brand-blue transition-colors group-hover:text-white group-focus-within:text-white dark:text-foreground">
        <Link
          to="/formations/$slug"
          params={{ slug: training.slug }}
          title={training.title}
          className="line-clamp-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-accent"
        >
          {training.title}
        </Link>
      </h3>
      {filled(training.summary) && (
        <p className="mt-5 line-clamp-3 text-lg leading-8 text-muted-foreground transition-colors group-hover:text-white/90 group-focus-within:text-white/90">
          {training.summary}
        </p>
      )}

      <div aria-hidden="true" className="mt-auto pt-10">
        <span className="block h-0.5 w-20 bg-brand-accent transition-colors group-hover:bg-white group-focus-within:bg-white" />
      </div>

      {/* Toute la carte mène à la formation ; le titre reste le lien annoncé et atteint au clavier. */}
      <Link
        to="/formations/$slug"
        params={{ slug: training.slug }}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-[1] rounded-3xl"
      />
    </article>
  );
}
