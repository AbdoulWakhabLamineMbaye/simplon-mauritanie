import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useId } from "react";

import { AccentHeading } from "@/components/shared/AccentHeading";
import { Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Project, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Cta, type Heading } from "@/lib/content";

/** Projets présentés sur l'accueil. */
const MAX_PROJECTS = 4;

/**
 * Accueil › « Projets en vitrine » (Pages › Accueil › Projets) : quatre projets, les « mis en avant » d'abord ;
 * photo, carte blanche avec titre et résumé, flèche rouge. Toute la carte mène au projet.
 */
export function ProjectsSection({
  page,
  projects,
}: {
  page: PublicPage | null;
  projects: Project[];
}) {
  const heading = sectionOf<Heading & Cta>(page, "projects");
  const id = useId();
  const shown = [
    ...projects.filter((project) => project.isFeatured),
    ...projects.filter((project) => !project.isFeatured),
  ].slice(0, MAX_PROJECTS);
  if (!heading || !filled(heading.title) || shown.length === 0) return null;

  return (
    <Section labelledBy={`${id}-titre`} className="py-12 lg:py-16">
      <AccentHeading heading={heading} id={`${id}-titre`} align="center" />
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((project) => (
          <li key={project.id}>
            <ProjectTile project={project} />
          </li>
        ))}
      </ul>
      <div className="mt-10 flex justify-center">
        <CtaButton label={heading.ctaLabel} href={heading.ctaUrl} className="rounded-full px-7" />
      </div>
    </Section>
  );
}

function ProjectTile({ project }: { project: Project }) {
  return (
    <article className="group/project relative flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-[0_18px_40px_-28px_rgba(0,0,0,0.45)] ring-1 ring-border/60 transition duration-300 hover:-translate-y-1 dark:bg-background">
      <MediaImage
        src={project.imageUrl}
        alt=""
        className="aspect-[4/3] w-full transition duration-700 group-hover/project:scale-105"
      />
      <span
        aria-hidden="true"
        className="absolute right-4 top-[calc(75%*0.75-1.25rem)] flex size-10 items-center justify-center rounded-full bg-brand-accent text-white shadow-lg transition duration-300 group-hover/project:rotate-45"
      >
        <ArrowUpRight className="size-5" />
      </span>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-bold text-primary dark:text-foreground">
          <Link
            to="/projets/$slug"
            params={{ slug: project.slug }}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-brand-accent"
          >
            {project.title}
          </Link>
        </h3>
        {filled(project.summary) && (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {project.summary}
          </p>
        )}
      </div>
    </article>
  );
}
