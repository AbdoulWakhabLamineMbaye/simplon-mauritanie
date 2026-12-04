import { ProjectCard } from "@/components/cards";
import { Section } from "@/components/shared/layout";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { CtaButton } from "@/components/shared/SmartLink";
import type { Project, PublicPage } from "@/lib/api/types";
import { sectionOf } from "@/lib/content";

/** Accueil › « Projets » : 3 projets, les « mis en avant » s'il y en a. */
export function ProjectsSection({
  page,
  projects,
}: {
  page: PublicPage | null;
  projects: Project[];
}) {
  const heading = sectionOf(page, "projects");
  const featured = (
    projects.some((project) => project.isFeatured)
      ? projects.filter((project) => project.isFeatured)
      : projects
  ).slice(0, 3);
  if (!heading || featured.length === 0) return null;
  return (
    <Section>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading heading={heading} />
        <CtaButton label={heading.ctaLabel} href={heading.ctaUrl} variant="secondary" />
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {featured.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </Section>
  );
}
