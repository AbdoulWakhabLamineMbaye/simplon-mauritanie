import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { MediaImage } from "@/components/shared/MediaImage";
import type { Project } from "@/lib/api/types";
import { filled } from "@/lib/content";

/** Carte d'un projet (maquette) : photo, flèche rouge à cheval, titre et résumé. Toute la carte mène au projet. */
export function ProjectTile({ project }: { project: Project }) {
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
        <h2 className="pr-10 font-bold text-primary dark:text-foreground">
          <Link
            to="/projets/$slug"
            params={{ slug: project.slug }}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand-accent"
          >
            {project.title}
          </Link>
        </h2>
        {filled(project.summary) && (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {project.summary}
          </p>
        )}
      </div>
    </article>
  );
}
