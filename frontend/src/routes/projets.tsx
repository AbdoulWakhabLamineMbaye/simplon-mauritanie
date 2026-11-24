import { createFileRoute } from "@tanstack/react-router";

import { ProjectsPage } from "@/features/projects/ProjectsPages";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/projets")({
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
    return <ProjectsPage page={page} projects={projects} />;
  },
});
