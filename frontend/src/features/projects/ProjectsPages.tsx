import { useNavigate } from "@tanstack/react-router";

import { MissingContent } from "@/components/layout/DetailHero";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SlantedHero } from "@/components/layout/SlantedHero";
import { EmptyState } from "@/components/shared/blocks";
import { Container, Section } from "@/components/shared/layout";
import { MediaImage } from "@/components/shared/MediaImage";
import { PageNumbers } from "@/components/shared/PageNumbers";
import { PhotoGrid } from "@/components/shared/PhotoGallery";
import { Paragraphs } from "@/components/shared/Prose";
import type { Project, PublicPage } from "@/lib/api/types";
import { filled, sectionOf, type Heading } from "@/lib/content";

import { DetailBlock, ItemList, ProjectInfos, ProjectTile } from "./sections";

const PARENT = { to: "/projets", label: "Projets" };

/** Projets par page (trois colonnes, deux lignes). */
const PROJECTS_PER_PAGE = 6;

/**
 * Nos projets, d'après la maquette : bandeau rouge incliné (Pages › Projets › Bannière), cartes (photo, flèche
 * rouge, titre, résumé) et pagination. La page est dans l'adresse (`?page=`).
 */
export function ProjectsPage({
  page,
  projects,
  current = 1,
}: {
  page: PublicPage | null;
  projects: Project[];
  /** Page demandée dans l'adresse. */
  current?: number | undefined;
}) {
  const navigate = useNavigate();
  const hero = sectionOf<Heading>(page, "hero");
  const pages = Math.max(1, Math.ceil(projects.length / PROJECTS_PER_PAGE));
  const shown = Math.min(Math.max(current, 1), pages);
  const visible = projects.slice((shown - 1) * PROJECTS_PER_PAGE, shown * PROJECTS_PER_PAGE);

  return (
    <SiteLayout contactCta={false}>
      <SlantedHero title={filled(hero?.title) ? hero.title : "Nos projets"} badge={hero?.eyebrow} />
      <Section className="py-12 lg:py-16">
        {visible.length > 0 ? (
          <>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((project) => (
                <li key={project.id}>
                  <ProjectTile project={project} />
                </li>
              ))}
            </ul>
            <PageNumbers
              page={shown}
              pages={pages}
              label="Pages des projets"
              onChange={(next) =>
                void navigate({ to: "/projets", search: next > 1 ? { page: next } : {} })
              }
            />
          </>
        ) : (
          <EmptyState title="Aucun projet publié pour le moment" />
        )}
      </Section>
    </SiteLayout>
  );
}

/**
 * Projet, d'après la maquette : bandeau rouge (« Nos projets » en pastille, titre), puis sur une colonne la
 * photo, la description, les objectifs, les résultats, les informations du projet et la galerie. Chaque bloc
 * ne s'affiche que s'il est renseigné.
 */
export function ProjectDetailPage({ project }: { project: Project | null }) {
  if (!project) {
    return (
      <SiteLayout contactCta={false}>
        <MissingContent parent={PARENT} label="Projet introuvable" />
      </SiteLayout>
    );
  }
  return (
    <SiteLayout contactCta={false}>
      <SlantedHero
        title={project.title}
        badge="Nos projets"
        back={{ to: "/projets", label: "Tous les projets" }}
      />
      <Container className="max-w-3xl py-12 lg:py-16">
        <article>
          {project.imageUrl && (
            <MediaImage
              src={project.imageUrl}
              alt=""
              eager
              className="aspect-[16/9] w-full rounded-2xl shadow-[0_24px_50px_-30px_rgba(0,0,0,0.5)]"
            />
          )}
          {(filled(project.description) || filled(project.summary)) && (
            <DetailBlock title="Description">
              <Paragraphs
                text={filled(project.description) ? project.description : project.summary}
              />
            </DetailBlock>
          )}
          {project.objectives.length > 0 && (
            <DetailBlock title="Objectifs">
              <ItemList items={project.objectives} />
            </DetailBlock>
          )}
          {project.results.length > 0 && (
            <DetailBlock title="Résultats">
              <ItemList items={project.results} />
            </DetailBlock>
          )}
          <ProjectInfos project={project} />
          {project.gallery.length > 0 && (
            <DetailBlock title="Galerie">
              <PhotoGrid title={project.title} photos={project.gallery} columns={2} />
            </DetailBlock>
          )}
        </article>
      </Container>
    </SiteLayout>
  );
}
