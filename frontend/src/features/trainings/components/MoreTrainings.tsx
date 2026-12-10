import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronLeft, ChevronRight, Tag } from "lucide-react";
import { useState } from "react";

import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import type { Training, TrainingCategory } from "@/lib/api/types";
import { filled } from "@/lib/content";

const PER_PAGE = 3;

/** Carte d'aperçu (bloc « Voir plus de formations ») : image, catégorie, titre, résumé, « En savoir plus ». */
function TrainingPreviewCard({
  training,
  categoryName,
}: {
  training: Training;
  categoryName: string | undefined;
}) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-card shadow-[0_24px_50px_-30px_rgba(0,0,0,0.4)] ring-1 ring-border/70">
      <MediaImage
        src={training.imageUrl}
        alt=""
        className="aspect-[16/10] w-full transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="relative z-[1] -mt-10 mx-4 flex flex-1 flex-col rounded-2xl bg-card p-5 shadow-md">
        {categoryName && (
          <p className="inline-flex w-fit items-center gap-1.5 rounded-md bg-brand-accent-soft px-2.5 py-1 text-xs font-semibold text-brand-accent dark:bg-brand-accent/15">
            <Tag aria-hidden="true" className="size-3.5" />
            {categoryName}
          </p>
        )}
        <h3 className="mt-3 font-heading text-lg font-bold text-brand-blue dark:text-foreground">
          <Link
            to="/formations/$slug"
            params={{ slug: training.slug }}
            className="line-clamp-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
          >
            {training.title}
          </Link>
        </h3>
        {filled(training.summary) && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {training.summary}
          </p>
        )}
      </div>
      <p className="mt-4 flex items-center gap-1.5 border-t border-border px-6 py-4 text-sm font-bold text-primary transition-colors group-hover:text-brand-accent dark:text-foreground">
        En savoir plus
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </p>
      {/* Toute la carte mène à la formation ; le titre reste le lien annoncé et atteint au clavier. */}
      <Link
        to="/formations/$slug"
        params={{ slug: training.slug }}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-[2] rounded-3xl"
      />
    </article>
  );
}

/**
 * Fiche formation › « Voir plus de formations » : les autres formations (même catégorie d'abord),
 * 3 par page, avec des flèches de pagination.
 */
export function MoreTrainings({
  current,
  trainings,
  categories,
}: {
  current: Training;
  trainings: Training[];
  categories: TrainingCategory[];
}) {
  const [page, setPage] = useState(0);
  const others = [
    ...trainings.filter((t) => t.id !== current.id && t.categoryId === current.categoryId),
    ...trainings.filter((t) => t.id !== current.id && t.categoryId !== current.categoryId),
  ];
  if (others.length === 0) return null;

  const pages = Math.ceil(others.length / PER_PAGE);
  const shown = others.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const categoryName = (id: string | null) => categories.find((item) => item.id === id)?.name;
  const navClass =
    "flex h-11 w-14 items-center justify-center rounded-full bg-brand-accent text-white shadow-[0_10px_24px_-12px_rgba(228,0,70,0.8)] transition hover:bg-brand-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-35";

  return (
    <Section labelledBy="more-trainings-title">
      <h2
        id="more-trainings-title"
        className="text-center text-3xl font-extrabold tracking-tight text-brand-blue dark:text-foreground sm:text-4xl lg:text-5xl"
      >
        Voir plus de formations
      </h2>
      <div aria-live="polite" className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((training) => (
          <TrainingPreviewCard
            key={training.id}
            training={training}
            categoryName={categoryName(training.categoryId)}
          />
        ))}
      </div>
      {pages > 1 && (
        <nav
          aria-label="Pages des formations"
          className="mt-10 flex items-center justify-center gap-5"
        >
          <button
            type="button"
            onClick={() => setPage((value) => value - 1)}
            disabled={page === 0}
            aria-label="Formations précédentes"
            className={navClass}
          >
            <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={2.5} />
          </button>
          <p className="text-sm font-semibold text-primary dark:text-foreground">
            Page {page + 1} <span className="text-muted-foreground">sur {pages}</span>
          </p>
          <button
            type="button"
            onClick={() => setPage((value) => value + 1)}
            disabled={page >= pages - 1}
            aria-label="Formations suivantes"
            className={navClass}
          >
            <ChevronRight aria-hidden="true" className="size-5" strokeWidth={2.5} />
          </button>
        </nav>
      )}
    </Section>
  );
}
