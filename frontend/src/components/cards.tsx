import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CalendarDays,
  Clock,
  ExternalLink,
  MapPin,
  Quote,
} from "lucide-react";

import { Icon } from "@/components/shared/Icon";
import { MediaImage } from "@/components/shared/MediaImage";
import type {
  Album,
  Article,
  JobOffer,
  Partner,
  PressArticle,
  Project,
  Testimonial,
  Training,
} from "@/lib/api/types";
import { filled } from "@/lib/content";
import { CONTRACT_TYPE_LABELS, formatDate, TRAINING_FORMAT_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

// Cartes des collections, partagées par l'accueil et les pages de liste (une seule présentation par contenu).

const cardClass =
  "group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.45)]";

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
        <h3 className="mt-2 text-xl font-bold text-primary dark:text-foreground">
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
        <h3 className="pr-8 font-heading text-lg font-bold text-primary dark:text-foreground sm:text-xl">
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

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className={cn(cardClass, "relative")}>
      <div className="overflow-hidden">
        <MediaImage
          src={project.imageUrl}
          alt=""
          className="aspect-[4/3] w-full transition duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        {filled(project.period) && (
          <p className="text-xs font-bold uppercase tracking-wider text-brand-accent">
            {project.period}
          </p>
        )}
        <h3 className="mt-2 text-xl font-bold text-primary dark:text-foreground">
          <Link
            to="/projets/$slug"
            params={{ slug: project.slug }}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {project.title}
          </Link>
        </h3>
        {filled(project.summary) && (
          <p className="mt-3 line-clamp-3 leading-7 text-muted-foreground">{project.summary}</p>
        )}
        <span className="mt-auto inline-flex items-center gap-2 pt-5 font-bold text-primary dark:text-brand-green">
          Découvrir{" "}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-1"
          />
        </span>
      </div>
    </article>
  );
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className={cn(cardClass, "relative")}>
      <div className="overflow-hidden">
        <MediaImage
          src={article.coverImageUrl}
          alt=""
          className="aspect-[16/10] w-full transition duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider">
          {filled(article.category) && (
            <span className="text-brand-accent">{article.category}</span>
          )}
          {article.publishedAt && (
            <time dateTime={article.publishedAt} className="text-muted-foreground">
              {formatDate(article.publishedAt, "short")}
            </time>
          )}
        </div>
        <h3 className="mt-2 text-xl font-bold text-primary dark:text-foreground">
          <Link
            to="/actualites/$slug"
            params={{ slug: article.slug }}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {article.title}
          </Link>
        </h3>
        {filled(article.excerpt) && (
          <p className="mt-3 line-clamp-3 leading-7 text-muted-foreground">{article.excerpt}</p>
        )}
      </div>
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
      <h3 className="mt-5 text-xl font-bold text-primary dark:text-foreground">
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

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-3xl border border-border bg-card p-7">
      <Quote aria-hidden="true" className="size-9 text-brand-accent" />
      <blockquote className="mt-4 flex-1 text-lg leading-8 text-foreground">
        « {testimonial.quote} »
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-4">
        <MediaImage src={testimonial.photoUrl} alt="" className="size-14 shrink-0 rounded-full" />
        <span>
          <span className="block font-bold text-primary dark:text-foreground">
            {testimonial.fullName}
          </span>
          {filled(testimonial.position) && (
            <span className="block text-sm text-muted-foreground">{testimonial.position}</span>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

export function PartnerLogo({ partner }: { partner: Partner }) {
  const content = partner.logoUrl ? (
    <img
      src={partner.logoUrl}
      alt={partner.name}
      loading="lazy"
      className="max-h-16 w-auto object-contain grayscale transition hover:grayscale-0 dark:invert-[.1]"
    />
  ) : (
    <span className="text-center font-heading text-lg font-bold text-primary dark:text-foreground">
      {partner.name}
    </span>
  );
  const box = "flex h-28 items-center justify-center rounded-2xl border border-border bg-card px-6";
  return partner.websiteUrl ? (
    <a
      href={partner.websiteUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={box}
      aria-label={partner.name}
    >
      {content}
    </a>
  ) : (
    <div className={box}>{content}</div>
  );
}

export function AlbumCard({ album, onOpen }: { album: Album; onOpen: (album: Album) => void }) {
  return (
    <button type="button" onClick={() => onOpen(album)} className={cn(cardClass, "text-left")}>
      <div className="relative overflow-hidden">
        <MediaImage
          src={album.photos[0]}
          alt=""
          className="aspect-[4/3] w-full transition duration-700 group-hover:scale-105"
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
        <span className="mt-1 block text-lg font-bold text-primary dark:text-foreground">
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
      className={cn(cardClass, "flex-row items-stretch")}
    >
      <MediaImage src={article.imageUrl} alt="" className="hidden w-36 shrink-0 sm:block" />
      <span className="flex flex-1 flex-col p-5">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
          {article.outlet}
          {article.publishedOn && ` · ${formatDate(article.publishedOn, "short")}`}
        </span>
        <span className="mt-2 font-bold text-primary dark:text-foreground">{article.title}</span>
        {filled(article.excerpt) && (
          <span className="mt-2 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</span>
        )}
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold text-primary dark:text-brand-green">
          Lire l’article <ExternalLink aria-hidden="true" className="size-4" />
        </span>
      </span>
    </a>
  );
}
