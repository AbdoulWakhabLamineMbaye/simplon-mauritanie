import { createFileRoute } from "@tanstack/react-router";

import { ProjectsPage } from "@/features/projects/ProjectsPages";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/projets")({
  // `?page=` : page de la liste (la première reste absente de l'adresse).
  validateSearch: (search: Record<string, unknown>): { page?: number } => {
    const page = Number(search["page"]);
    return Number.isInteger(page) && page > 1 ? { page } : {};
  },
  loader: async () => {
    const [page, projects] = await Promise.all([
      settleOrNull(publicApi.page("projects")),
      settle(publicApi.projects(), []),
    ]);
    return { page, projects };
  },
  head: () =>
    seo({
      title: "Projets",
      description: "Les programmes à impact menés avec nos partenaires.",
      path: "/projets",
    }),
  component: function ProjectsRoute() {
    const { page, projects } = Route.useLoaderData();
    return <ProjectsPage page={page} projects={projects} current={Route.useSearch().page} />;
  },
});
