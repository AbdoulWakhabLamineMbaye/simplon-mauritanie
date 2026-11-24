import { createFileRoute } from "@tanstack/react-router";

import { SolutionsPage } from "@/features/solutions/SolutionsPage";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/nos-solutions")({
  loader: async () => {
    const [page, faqs] = await Promise.all([
      settleOrNull(publicApi.page("solutions")),
      settle(publicApi.faqs(), []),
    ]);
    return { page, faqs };
  },
  head: () =>
    seo({
      title: "Nos solutions",
      description: "Formation des équipes et solutions numériques pour les organisations.",
      path: "/nos-solutions",
    }),
  component: function RouteComponent() {
    return <SolutionsPage data={Route.useLoaderData()} />;
  },
});
