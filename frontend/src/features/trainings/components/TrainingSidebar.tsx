import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Search } from "lucide-react";
import { useId, useState } from "react";

import type { Training, TrainingCategory } from "@/lib/api/types";
import { categorySlug } from "@/lib/categories";
import { cn } from "@/lib/utils";

const panelClass = "rounded-2xl bg-ice p-6 ring-1 ring-border/70 dark:bg-card";
const panelTitleClass = "font-heading text-lg font-bold text-brand-blue dark:text-foreground";

/**
 * Colonne d'une fiche formation : recherche (ouvre le catalogue filtré) et catégories en accordéon — un clic
 * déplie la liste des formations de la catégorie (une seule ouverte à la fois). Celle de la formation affichée
 * est ouverte au départ.
 */
export function TrainingSidebar({
  trainings,
  categories,
  currentCategoryId,
  currentTrainingId,
}: {
  trainings: Training[];
  categories: TrainingCategory[];
  currentCategoryId: string | null;
  currentTrainingId: string;
}) {
  const navigate = useNavigate();
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(currentCategoryId);
  const used = categories
    .map((item) => ({
      ...item,
      count: trainings.filter((training) => training.categoryId === item.id).length,
    }))
    .filter((item) => item.count > 0);

  return (
    <aside className="space-y-6 lg:sticky lg:top-28">
      <form
        role="search"
        className={panelClass}
        onSubmit={(event) => {
          event.preventDefault();
          const recherche = query.trim();
          void navigate({
            to: "/formations",
            search: recherche ? { recherche } : {},
            hash: "catalogue",
          });
        }}
      >
        <label htmlFor={inputId} className={panelTitleClass}>
          Rechercher une formation
        </label>
        <div className="mt-4 flex items-center rounded-xl bg-card ring-1 ring-border focus-within:ring-2 focus-within:ring-brand-accent">
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Développement, data…"
            maxLength={100}
            className="h-12 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            aria-label="Lancer la recherche"
            className="mr-1 flex size-10 items-center justify-center rounded-lg text-primary transition hover:bg-brand-accent hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent dark:text-foreground"
          >
            <Search aria-hidden="true" className="size-5" />
          </button>
        </div>
      </form>

      {used.length > 0 && (
        <nav aria-labelledby={`${inputId}-categories`} className={panelClass}>
          <h2 id={`${inputId}-categories`} className={panelTitleClass}>
            Catégories
          </h2>
          <ul className="mt-4 space-y-3">
            {used.map((item) => {
              const expanded = item.id === openId;
              const panelId = `${inputId}-categorie-${item.id}`;
              const items = trainings.filter((training) => training.categoryId === item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpenId(expanded ? null : item.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-left text-sm font-semibold shadow-sm ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2",
                      expanded
                        ? "bg-brand-accent text-white ring-brand-accent"
                        : "bg-card text-primary ring-border/60 hover:text-brand-accent hover:ring-brand-accent dark:text-foreground",
                    )}
                  >
                    <span>
                      {item.name} <span className="font-medium opacity-75">({item.count})</span>
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      className={cn(
                        "size-4 shrink-0 transition-transform duration-300 motion-reduce:transition-none",
                        expanded && "rotate-90",
                      )}
                    />
                  </button>

                  {/* Ouverture animée en hauteur (grille 0fr → 1fr) ; contenu inerte une fois replié. */}
                  <div
                    id={panelId}
                    inert={!expanded}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
                      expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <ul className="mt-2 space-y-1 rounded-xl bg-card p-2 ring-1 ring-border/60">
                        {items.map((training) => {
                          const current = training.id === currentTrainingId;
                          return (
                            <li key={training.id}>
                              {current ? (
                                <span
                                  aria-current="page"
                                  className="flex items-center gap-2.5 rounded-lg bg-brand-accent-soft px-3 py-2.5 text-sm font-semibold text-brand-accent dark:bg-brand-accent/15"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="size-1.5 shrink-0 rounded-full bg-current"
                                  />
                                  {training.title}
                                </span>
                              ) : (
                                <Link
                                  to="/formations/$slug"
                                  params={{ slug: training.slug }}
                                  className="group flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-primary transition hover:bg-muted hover:text-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent dark:text-foreground"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="size-1.5 shrink-0 rounded-full bg-brand-accent/60 transition group-hover:bg-brand-accent"
                                  />
                                  {training.title}
                                </Link>
                              )}
                            </li>
                          );
                        })}
                        <li className="border-t border-border pt-1">
                          <Link
                            to="/formations"
                            search={{ categorie: categorySlug(item) }}
                            hash="catalogue"
                            className="flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-brand-accent transition hover:bg-brand-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent dark:hover:bg-brand-accent/15"
                          >
                            Voir dans le catalogue
                            <ArrowRight aria-hidden="true" className="size-3.5" />
                          </Link>
                        </li>
                      </ul>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </aside>
  );
}
