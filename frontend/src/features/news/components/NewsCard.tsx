import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays } from "lucide-react";

import { MediaImage } from "@/components/shared/MediaImage";
import type { Article } from "@/lib/api/types";
import { filled } from "@/lib/content";
import { formatDate } from "@/lib/format";

/**
 * Carte d'une actualité (maquette) : photo, date, titre, extrait et « Lire l'article ». Toute la carte mène à
 * l'article ; le lien « Lire l'article » est un rappel visuel, masqué aux lecteurs d'écran.
 */
export function NewsCard({ article }: { article: Article }) {
  return (
    <article className="group/news relative flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-[0_18px_40px_-28px_rgba(0,0,0,0.45)] ring-1 ring-border/60 transition duration-300 hover:-translate-y-1 dark:bg-background">
      <div className="overflow-hidden">
        <MediaImage
          src={article.coverImageUrl}
          alt=""
          className="aspect-[16/10] w-full transition duration-700 group-hover/news:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        {article.publishedAt && (
          <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <CalendarDays aria-hidden="true" className="size-4 text-brand-accent" />
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, "short")}</time>
          </p>
        )}
        <h2 className="mt-3 line-clamp-3 text-lg font-bold leading-snug text-primary dark:text-foreground">
          <Link
            to="/actualites/$slug"
            params={{ slug: article.slug }}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand-accent"
          >
            {article.title}
          </Link>
        </h2>
        {filled(article.excerpt) && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
            {article.excerpt}
          </p>
        )}
        <span
          aria-hidden="true"
          className="mt-auto inline-flex w-fit items-center gap-1.5 border-b-2 border-brand-accent pt-5 text-sm font-bold text-primary transition-colors group-hover/news:text-brand-accent dark:text-foreground"
        >
          Lire l’article
          <ArrowRight className="size-4 transition-transform group-hover/news:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
