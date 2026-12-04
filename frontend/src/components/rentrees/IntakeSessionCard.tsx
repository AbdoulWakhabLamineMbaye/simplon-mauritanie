import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, ExternalLink } from "lucide-react";

import { MediaImage } from "@/components/shared/MediaImage";
import type { Intake } from "@/lib/api/types";
import { filled } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { hasStarted } from "@/lib/intakes";

/** Information clé d'une rentrée, sur la ligne « ● … » de la carte. */
function keyInfo(intake: Intake, started: boolean): string {
  if (started && intake.startsAt)
    return `Session en cours depuis le ${formatDate(intake.startsAt)}`;
  if (intake.phase === "open" && intake.applicationClosesAt) {
    return `Candidatures jusqu'au ${formatDate(intake.applicationClosesAt)}`;
  }
  if (intake.phase !== "open" && intake.applicationOpensAt) {
    return `Candidatures dès le ${formatDate(intake.applicationOpensAt)}`;
  }
  if (intake.startsAt) return `Début le ${formatDate(intake.startsAt)}`;
  if (intake.seats) return `${intake.seats} places`;
  return "Dates bientôt annoncées";
}

const pillClass =
  "inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-brand-accent px-5 text-sm font-bold text-white shadow-[0_10px_24px_-12px_rgba(228,0,70,0.8)] transition hover:bg-brand-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2";

/**
 * Carte d'une rentrée (page Rentrées, fiche formation), comme sur la maquette du Sénégal : visuel avec la
 * durée en pastille, campus, titre, information clé ; « S'inscrire maintenant » quand les candidatures sont
 * ouvertes et la session pas encore commencée, et ↗ vers la fiche de la formation. Une session en cours
 * (date de début passée) n'a pas de bouton.
 */
export function IntakeSessionCard({
  intake,
  trainingSlug,
}: {
  intake: Intake;
  /** Slug de la formation de la rentrée : bouton ↗ « Voir la formation ». */
  trainingSlug?: string | undefined;
}) {
  const started = hasStarted(intake);
  const open = intake.phase === "open" && !started;
  return (
    <article className="flex h-full flex-col rounded-3xl bg-card p-4 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.4)] ring-1 ring-border/70">
      <div className="relative overflow-hidden rounded-2xl">
        <MediaImage src={intake.imageUrl} alt="" className="aspect-square w-full" />
        {filled(intake.duration) && (
          <p className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-baseline gap-1.5 whitespace-nowrap rounded-full bg-brand-accent px-4 py-1.5 text-white shadow-lg">
            <span className="font-heading text-lg font-extrabold first-letter:uppercase">
              {intake.duration}
            </span>
            <span className="text-xs font-semibold">de formation</span>
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
        <p className="text-sm font-medium text-primary/80 dark:text-foreground/80">
          {filled(intake.campus) ? intake.campus : "Simplon Mauritanie"}
        </p>
        <h3 className="mt-2 line-clamp-3 font-heading text-xl font-bold leading-snug text-primary dark:text-foreground">
          {intake.title}
        </h3>
        <div className="mt-auto pt-4">
          <p className="flex items-center gap-2 border-t border-border pt-4 text-sm text-primary dark:text-foreground">
            <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-brand-accent" />
            {keyInfo(intake, started)}
          </p>
        </div>

        {open && (
          <div className="mt-5 flex items-center gap-2">
            {filled(intake.applyUrl) ? (
              <a
                href={intake.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={pillClass}
              >
                S'inscrire maintenant <ExternalLink aria-hidden="true" className="size-4" />
                <span className="sr-only">(site externe)</span>
              </a>
            ) : (
              <Link to="/candidater" search={{ rentree: intake.id }} className={pillClass}>
                S'inscrire maintenant <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            )}
            {trainingSlug && (
              <Link
                to="/formations/$slug"
                params={{ slug: trainingSlug }}
                aria-label={`Voir la formation : ${intake.title}`}
                className="flex size-11 items-center justify-center rounded-full bg-brand-accent text-white transition hover:bg-brand-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
              >
                <ArrowUpRight aria-hidden="true" className="size-5" />
              </Link>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
