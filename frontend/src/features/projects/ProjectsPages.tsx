import { CalendarDays, Handshake, MapPin } from "lucide-react";

import { ProjectCard } from "@/components/cards";
import { DetailHero, MissingContent } from "@/components/layout/DetailHero";
import { PageHero, type HeroContent } from "@/components/layout/PageHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { EmptyState } from "@/components/shared/blocks";
import { Container, Section } from "@/components/shared/layout";
import { PhotoGrid } from "@/components/shared/PhotoGallery";
import { BulletList, Paragraphs } from "@/components/shared/Prose";
import type { Project, PublicPage } from "@/lib/api/types";
import { sectionOf } from "@/lib/content";

const PARENT = { to: "/projets", label: "Projets" };

export function ProjectsPage({ page, projects }: { page: PublicPage | null; projects: Project[] }) {
  return (
    <SiteLayout>
      <PageHero hero={sectionOf<HeroContent>(page, "hero")} fallbackTitle="Nos projets" />
      <Section>
        {projects.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <EmptyState title="Aucun projet publié pour le moment" />
        )}
      </Section>
    </SiteLayout>
  );
}

/** Projet : présentation, objectifs, résultats, partenaires et galerie photo. */
export function ProjectDetailPage({ project }: { project: Project | null }) {
  if (!project) {
    return (
      <SiteLayout contactCta={false}>
        <MissingContent parent={PARENT} label="Projet introuvable" />
      </SiteLayout>
    );
  }
  const facts = [
    { icon: CalendarDays, value: project.period },
    { icon: MapPin, value: project.location },
    { icon: Handshake, value: project.partnerNames },
  ].filter((fact) => fact.value);

  return (
    <SiteLayout>
      <DetailHero
        parent={PARENT}
        title={project.title}
        subtitle={project.summary}
        imageUrl={project.imageUrl}
      >
        {facts.length > 0 && (
          <ul className="mt-6 space-y-2 text-sm text-primary-foreground/80">
            {facts.map(({ icon: FactIcon, value }) => (
              <li key={value} className="flex items-center gap-2">
                <FactIcon aria-hidden="true" className="size-4 text-brand-green" /> {value}
              </li>
            ))}
          </ul>
        )}
      </DetailHero>
      <Container className="grid gap-12 py-16 lg:grid-cols-[1.3fr_0.7fr]">
        <Paragraphs text={project.description} />
        <aside className="space-y-10 rounded-3xl border border-border bg-card p-7">
          <BulletList title="Objectifs" items={project.objectives} />
          <BulletList title="Résultats" items={project.results} />
        </aside>
      </Container>
      {project.gallery.length > 0 && (
        <Container className="pb-16">
          <h2 className="mb-6 text-2xl font-bold text-primary dark:text-foreground">En images</h2>
          <PhotoGrid title={project.title} photos={project.gallery} />
        </Container>
      )}
    </SiteLayout>
  );
}
