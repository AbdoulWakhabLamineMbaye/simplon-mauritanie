import { createFileRoute } from "@tanstack/react-router";

import { FabriquePage } from "@/features/fabrique/FabriquePage";
import { publicApi } from "@/lib/api/public";
import { settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/la-fabrique")({
  loader: async () => ({ page: await settleOrNull(publicApi.page("fabrique")) }),
  head: () =>
    seo({
      title: "La Fabrique",
      description: "Notre pédagogie, nos missions et notre impact.",
      path: "/la-fabrique",
    }),
  component: function RouteComponent() {
    return <FabriquePage data={Route.useLoaderData()} />;
  },
});
