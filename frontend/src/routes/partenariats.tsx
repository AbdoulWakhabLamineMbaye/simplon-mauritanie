import { createFileRoute } from "@tanstack/react-router";

import { PartnershipsPage } from "@/features/partnerships/PartnershipsPage";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/partenariats")({
  loader: async () => {
    const [page, partners, faqs] = await Promise.all([
      settleOrNull(publicApi.page("partnerships")),
      settle(publicApi.partners(), []),
      settle(publicApi.faqs(), []),
    ]);
    return { page, partners, faqs };
  },
  head: () =>
    seo({
      title: "Partenariats",
      description: "Recrutez nos talents, soutenez nos programmes, créez une fabrique.",
      path: "/partenariats",
    }),
  component: function RouteComponent() {
    return <PartnershipsPage data={Route.useLoaderData()} />;
  },
});
