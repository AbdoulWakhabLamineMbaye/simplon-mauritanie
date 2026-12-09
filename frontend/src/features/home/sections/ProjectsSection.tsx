import { useId } from "react";

import { ProjectSpotlightCard } from "@/components/cards";
import { AccentHeading } from "@/components/shared/AccentHeading";
import { Section } from "@/components/shared/layout";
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
            <ProjectSpotlightCard project={project} />
          </li>
        ))}
      </ul>
      <div className="mt-10 flex justify-center">
        <CtaButton label={heading.ctaLabel} href={heading.ctaUrl} className="rounded-full px-7" />
      </div>
    </Section>
  );
}
