import { createFileRoute } from "@tanstack/react-router";

import { FabriquePage } from "@/features/fabrique/FabriquePage";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/la-fabrique")({
  loader: async () => {
    const [page, jobOffers] = await Promise.all([
      settleOrNull(publicApi.page("fabrique")),
      settle(publicApi.jobOffers(), []),
    ]);
    return { page, jobOffers };
  },
  head: () =>
    seo({
      title: "La Fabrique",
      description: "Notre histoire, notre pédagogie et nos valeurs.",
      path: "/la-fabrique",
    }),
  component: function RouteComponent() {
    return <FabriquePage data={Route.useLoaderData()} />;
  },
});
