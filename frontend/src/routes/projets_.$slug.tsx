import { createFileRoute } from "@tanstack/react-router";

import { ProjectDetailPage } from "@/features/projects/ProjectsPages";
import { publicApi } from "@/lib/api/public";
import { settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/projets_/$slug")({
  loader: ({ params }) => settleOrNull(publicApi.project(params.slug)),
  head: ({ loaderData: project, params }) =>
    seo({
      title: project?.title ?? "Projet",
      description: project?.summary || "Projet de Simplon Mauritanie.",
      path: `/projets/${params.slug}`,
      image: project?.imageUrl,
      type: "article",
      noindex: !project,
    }),
  component: function RouteComponent() {
    return <ProjectDetailPage project={Route.useLoaderData()} />;
  },
});
