import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CalendarDays,
  Clock,
  ExternalLink,
  MapPin,
} from "lucide-react";

import { Icon } from "@/components/shared/Icon";
import { MediaImage } from "@/components/shared/MediaImage";
import type {
  Album,
  Article,
  Intake,
  JobOffer,
  PressArticle,
  Project,
  Training,
} from "@/lib/api/types";
import { filled } from "@/lib/content";
import { CONTRACT_TYPE_LABELS, formatDate, TRAINING_FORMAT_LABELS } from "@/lib/format";
import { hasStarted } from "@/lib/intakes";
import { cn } from "@/lib/utils";

// Cartes des collections, partagées par l'accueil et les pages de liste (une seule présentation par contenu).

const cardClass =
  "group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.45)]";

/** Anneau de focus clavier des cartes cliquables (charte : rouge Simplon). */
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2";

function Meta({ icon: MetaIcon, children }: { icon: typeof Clock; children: string }) {
  if (!filled(children)) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
      <MetaIcon aria-hidden="true" className="size-4 text-brand-accent" />
      {children}
    </span>
  );
}

export function TrainingCard({
  training,
  categoryName,
}: {
  training: Training;
  categoryName?: string | undefined;
}) {
  return (
    <article className={cardClass}>
      <div className="relative">
        <MediaImage src={training.imageUrl} alt="" className="aspect-[16/10] w-full" />
        {filled(training.tag) && (
          <span className="absolute left-4 top-4 rounded-full bg-brand-accent px-3 py-1 text-xs font-bold text-white">
            {training.tag}
          </span>
        )}
        <span className="absolute -bottom-6 right-6 flex size-12 items-center justify-center rounded-2xl bg-primary text-brand-green shadow-lg">
          <Icon name={training.icon} className="size-6" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6 pt-8">
        {categoryName && (
          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
            {categoryName}
          </p>
        )}
        <h3 className="mt-2 text-xl font-bold text-brand-blue dark:text-foreground">
          <Link
            to="/formations/$slug"
            params={{ slug: training.slug }}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {training.title}
          </Link>
        </h3>
        {filled(training.summary) && (
          <p className="mt-3 line-clamp-3 leading-7 text-muted-foreground">{training.summary}</p>
        )}
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-5">
          <Meta icon={Clock}>{training.duration}</Meta>
          <Meta icon={MapPin}>{TRAINING_FORMAT_LABELS[training.format]}</Meta>
        </div>
      </div>
    </article>
  );
}

/**
 * Carte « vitrine » d'une formation (carrousel de l'accueil) : grande photo, panneau blanc incrusté en bas
 * avec le titre et le résumé, pastille rouge ↗ à cheval sur son coin. Toute la carte est cliquable.
 */
export function TrainingSpotlightCard({ training }: { training: Training }) {
  return (
    <article className="group relative h-[22rem] overflow-hidden rounded-3xl bg-primary shadow-[0_24px_50px_-28px_rgba(0,0,0,0.5)] sm:h-[24rem]">
      <MediaImage
        src={training.imageUrl}
        alt=""
        className="absolute inset-0 size-full transition-transform duration-700 ease-out group-hover:scale-105"
      />
      {filled(training.tag) && (
        <span className="absolute left-4 top-4 rounded-full bg-brand-accent px-3 py-1 text-xs font-bold text-white">
          {training.tag}
        </span>
      )}
      <div className="absolute inset-x-4 bottom-4 min-h-[9.5rem] rounded-2xl bg-card p-5 shadow-lg transition-transform duration-300 group-hover:-translate-y-1 sm:inset-x-5 sm:bottom-5 sm:min-h-[10.75rem] sm:p-6">
        <span
          aria-hidden="true"
          className="absolute -right-2 -top-6 flex size-12 items-center justify-center rounded-full bg-brand-accent text-white shadow-[0_10px_24px_-8px_rgba(228,0,70,0.7)] transition-transform duration-300 group-hover:rotate-45 sm:-right-3"
        >
          <ArrowUpRight className="size-5" strokeWidth={2.5} />
        </span>
        <h3 className="pr-8 font-heading text-lg font-bold text-brand-blue dark:text-foreground sm:text-xl">
          <Link
            to="/formations/$slug"
            params={{ slug: training.slug }}
            title={training.title}
            className="line-clamp-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
          >
            {training.title}
          </Link>
        </h3>
        {filled(training.summary) && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            {training.summary}
          </p>
        )}
      </div>
      {/* Toute la carte mène à la formation ; le titre reste le lien annoncé et atteint au clavier. */}
      <Link
        to="/formations/$slug"
        params={{ slug: training.slug }}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-[1]"
      />
    </article>
  );
}

/**
 * Carte d'un projet (accueil et page Projets) : photo, flèche rouge à cheval sur son bas, titre et résumé.
 * Toute la carte mène au projet. `as` : niveau du titre selon la page (h2 dans une liste sans autre titre,
 * h3 sous un titre de section).
 */
export function ProjectSpotlightCard({
  project,
  as: Title = "h3",
}: {
  project: Project;
  as?: "h2" | "h3";
}) {
  return (
    <article className="group/project relative flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-[0_18px_40px_-28px_rgba(0,0,0,0.45)] ring-1 ring-border/60 transition duration-300 hover:-translate-y-1 dark:bg-background">
      <div className="relative">
        <div className="overflow-hidden">
          <MediaImage
            src={project.imageUrl}
            alt=""
            className="aspect-[4/3] w-full transition duration-700 group-hover/project:scale-105"
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute -bottom-5 right-5 flex size-11 items-center justify-center rounded-full bg-brand-accent text-white shadow-[0_10px_24px_-8px_rgba(228,0,70,0.7)] transition duration-300 group-hover/project:rotate-45"
        >
          <ArrowUpRight className="size-5" strokeWidth={2.5} />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5 pt-6">
        <Title className="pr-10 font-bold text-brand-blue dark:text-foreground">
          <Link
            to="/projets/$slug"
            params={{ slug: project.slug }}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand-accent"
          >
            {project.title}
          </Link>
        </Title>
        {filled(project.summary) && (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {project.summary}
          </p>
        )}
      </div>
    </article>
  );
}

/**
 * Carte d'une actualité, sur le modèle de la carte des formations : photo plein cadre, catégorie en pastille,
 * carte blanche en bas (date, titre, extrait) et flèche rouge. Toute la carte mène à l'article ; le titre reste
 * le lien annoncé et atteint au clavier. `as` : niveau du titre selon la page (h2 dans une liste sans autre
 * titre, h3 sous un titre de section).
 */
export function ArticleSpotlightCard({
  article,
  as: Title = "h3",
}: {
  article: Article;
  as?: "h2" | "h3";
}) {
  return (
    <article className="group relative h-[21rem] overflow-hidden rounded-3xl bg-primary shadow-[0_24px_50px_-28px_rgba(0,0,0,0.5)] sm:h-[22rem]">
      <MediaImage
        src={article.coverImageUrl}
        alt=""
        className="absolute inset-0 size-full transition-transform duration-700 ease-out group-hover:scale-105"
      />
      {filled(article.category) && (
        <span className="absolute left-4 top-4 rounded-full bg-brand-accent px-3 py-1 text-xs font-bold text-white">
          {article.category}
        </span>
      )}
      <div className="absolute inset-x-4 bottom-4 min-h-[11rem] rounded-2xl bg-card p-5 shadow-lg transition-transform duration-300 group-hover:-translate-y-1 sm:inset-x-5 sm:bottom-5 sm:p-6">
        <span
          aria-hidden="true"
          className="absolute -right-2 -top-6 flex size-12 items-center justify-center rounded-full bg-brand-accent text-white shadow-[0_10px_24px_-8px_rgba(228,0,70,0.7)] transition-transform duration-300 group-hover:rotate-45 sm:-right-3"
        >
          <ArrowUpRight className="size-5" strokeWidth={2.5} />
        </span>
        {article.publishedAt && (
          <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <CalendarDays aria-hidden="true" className="size-4 text-brand-accent" />
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, "short")}</time>
          </p>
        )}
        <Title className="mt-2 pr-8 font-heading text-lg font-bold leading-snug text-brand-blue dark:text-foreground">
          <Link
            to="/actualites/$slug"
            params={{ slug: article.slug }}
            title={article.title}
            className="line-clamp-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2"
          >
            {article.title}
          </Link>
        </Title>
        {filled(article.excerpt) && (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {article.excerpt}
          </p>
        )}
      </div>
      <Link
        to="/actualites/$slug"
        params={{ slug: article.slug }}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 z-[1]"
      />
    </article>
  );
}

export function JobOfferCard({ offer }: { offer: JobOffer }) {
  return (
    <article className={cn(cardClass, "relative p-6")}>
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-green-soft text-primary dark:bg-primary/40 dark:text-brand-green">
          <Briefcase aria-hidden="true" className="size-6" />
        </span>
        <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground dark:bg-brand-green dark:text-primary-foreground">
          {CONTRACT_TYPE_LABELS[offer.contractType]}
        </span>
      </div>
      <h3 className="mt-5 text-xl font-bold text-brand-blue dark:text-foreground">
        <Link
          to="/la-fabrique/offres/$slug"
          params={{ slug: offer.slug }}
          className="after:absolute after:inset-0 focus-visible:outline-none"
        >
          {offer.title}
        </Link>
      </h3>
      {filled(offer.summary) && (
        <p className="mt-3 line-clamp-3 leading-7 text-muted-foreground">{offer.summary}</p>
      )}
      <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-5">
        <Meta icon={MapPin}>{offer.location}</Meta>
        <Meta icon={CalendarDays}>
          {offer.deadline ? `Jusqu'au ${formatDate(offer.deadline)}` : ""}
        </Meta>
      </div>
    </article>
  );
}

export function AlbumCard({ album, onOpen }: { album: Album; onOpen: (album: Album) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(album)}
      className={cn(cardClass, focusRing, "text-left")}
    >
      <div className="relative overflow-hidden">
        <MediaImage
          src={album.photos[0]}
          alt=""
          className="aspect-[4/3] w-full transition duration-700 motion-safe:group-hover:scale-105"
        />
        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white">
          {album.photos.length} photo{album.photos.length > 1 ? "s" : ""}
        </span>
      </div>
      <span className="block p-5">
        {filled(album.category) && (
          <span className="block text-xs font-bold uppercase tracking-wider text-brand-accent">
            {album.category}
          </span>
        )}
        <span className="mt-1 block text-lg font-bold text-brand-blue dark:text-foreground">
          {album.title}
        </span>
        {album.takenOn && (
          <span className="mt-1 block text-sm text-muted-foreground">
            {formatDate(album.takenOn)}
          </span>
        )}
      </span>
    </button>
  );
}

export function PressCard({ article }: { article: PressArticle }) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(cardClass, focusRing, "flex-row items-stretch")}
    >
      <MediaImage src={article.imageUrl} alt="" className="hidden w-36 shrink-0 sm:block" />
      <span className="flex flex-1 flex-col p-5">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
          {article.outlet}
          {article.publishedOn && ` · ${formatDate(article.publishedOn, "short")}`}
        </span>
        <span className="mt-2 font-bold text-brand-blue group-hover:text-brand-accent dark:text-foreground">
          {article.title}
        </span>
        {filled(article.excerpt) && (
          <span className="mt-2 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</span>
        )}
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold text-brand-accent dark:text-brand-green">
          Lire l’article <ExternalLink aria-hidden="true" className="size-4" />
          <span className="sr-only"> (nouvel onglet)</span>
        </span>
      </span>
    </a>
  );
}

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

const intakePillClass =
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
        <h3 className="mt-2 line-clamp-3 font-heading text-xl font-bold leading-snug text-brand-blue dark:text-foreground">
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
                className={intakePillClass}
              >
                S'inscrire maintenant <ExternalLink aria-hidden="true" className="size-4" />
                <span className="sr-only">(site externe)</span>
              </a>
            ) : (
              <Link to="/candidater" search={{ rentree: intake.id }} className={intakePillClass}>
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
