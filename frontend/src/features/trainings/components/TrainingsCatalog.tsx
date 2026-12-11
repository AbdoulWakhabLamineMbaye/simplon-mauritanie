import { useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";

import { EmptyState } from "@/components/shared/blocks";
import { Section } from "@/components/shared/layout";
import { Reveal } from "@/components/shared/Reveal";
import type { Training, TrainingCategory } from "@/lib/api/types";
import { categorySlug, findCategory } from "@/lib/categories";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";

import { TrainingTile } from "./TrainingTile";

/** Texte comparable : minuscules, sans accents (« Sécurité » trouve « securite »). */
function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/**
 * Formations › catalogue : filtres par catégorie puis grille de cartes. Les filtres sont dans l'adresse
 * (`?categorie=<slug>&recherche=<mots>`) : la page filtrée se partage et revient avec « Précédent ».
 */
export function TrainingsCatalog({
  trainings,
  categories,
  category,
  query,
}: {
  trainings: Training[];
  categories: TrainingCategory[];
  /** Slug de la catégorie choisie (paramètre `categorie` de l'adresse). */
  category: string | undefined;
  /** Mots cherchés (paramètre `recherche`), depuis la colonne « Rechercher » d'une fiche formation. */
  query?: string | undefined;
}) {
  const navigate = useNavigate();
  const active = findCategory(categories, category);
  const words = normalizeText(query ?? "")
    .split(/\s+/)
    .filter(Boolean);
  const visible = trainings.filter(
    (training) =>
      (!active || training.categoryId === active.id) &&
      words.every((word) =>
        normalizeText(`${training.title} ${training.summary} ${training.tag}`).includes(word),
      ),
  );
  // Seules les catégories qui ont au moins une formation publiée sont proposées.
  const used = categories
    .map((item) => ({
      ...item,
      count: trainings.filter((training) => training.categoryId === item.id).length,
    }))
    .filter((item) => item.count > 0);

  const go = (next: { categorie?: string | undefined; recherche?: string | undefined }) =>
    void navigate({
      to: "/formations",
      search: {
        ...(next.categorie ? { categorie: next.categorie } : {}),
        ...(next.recherche ? { recherche: next.recherche } : {}),
      },
      resetScroll: false,
    });

  const chip = (selected: boolean) =>
    cn(
      "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2",
      selected
        ? "bg-brand-accent text-white shadow-[0_10px_24px_-12px_rgba(228,0,70,0.8)]"
        : "bg-card text-foreground ring-1 ring-border hover:text-brand-accent hover:ring-brand-accent",
    );
  const count = (selected: boolean) =>
    cn(
      "rounded-full px-2 py-0.5 text-xs",
      selected ? "bg-white/20 text-white" : "bg-muted text-muted-foreground",
    );

  return (
    <Section id="catalogue" tone="muted">
      {used.length > 1 && (
        <div
          role="group"
          aria-label="Filtrer les formations par catégorie"
          className="mb-12 flex flex-wrap justify-center gap-3"
        >
          <button
            type="button"
            className={chip(!active)}
            aria-pressed={!active}
            onClick={() => go({ recherche: query })}
          >
            Toutes <span className={count(!active)}>{trainings.length}</span>
          </button>
          {used.map((item) => {
            const selected = active?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                className={chip(selected)}
                onClick={() => go({ categorie: categorySlug(item), recherche: query })}
              >
                {item.name} <span className={count(selected)}>{item.count}</span>
              </button>
            );
          })}
        </div>
      )}

      {words.length > 0 && (
        <p className="mb-10 flex flex-wrap items-center justify-center gap-3 text-center text-muted-foreground">
          <Search aria-hidden="true" className="size-4 text-brand-accent" />
          <span>
            {plural(visible.length, "résultat")} pour{" "}
            <strong className="text-foreground">« {query} »</strong>
          </span>
          <button
            type="button"
            onClick={() => go({ categorie: active && categorySlug(active) })}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-semibold text-brand-accent ring-1 ring-brand-accent/40 transition hover:bg-brand-accent hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent"
          >
            <X aria-hidden="true" className="size-3.5" /> Effacer la recherche
          </button>
        </p>
      )}

      {visible.length > 0 ? (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((training, index) => (
            <Reveal key={training.id} delay={(index % 3) * 80}>
              <TrainingTile training={training} />
            </Reveal>
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            words.length > 0
              ? "Aucune formation ne correspond à votre recherche"
              : "Aucune formation publiée pour le moment"
          }
          text={
            words.length > 0
              ? "Essayez avec d'autres mots, ou affichez toutes les formations."
              : "Revenez bientôt, ou consultez les prochaines rentrées."
          }
        />
      )}
    </Section>
  );
}
