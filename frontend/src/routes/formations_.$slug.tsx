import { createFileRoute } from "@tanstack/react-router";

import { TrainingDetailPage } from "@/features/trainings/TrainingsPages";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/formations_/$slug")({
  loader: async ({ params }) => {
    const [training, intakes] = await Promise.all([
      settleOrNull(publicApi.training(params.slug)),
      settle(publicApi.intakes(), []),
    ]);
    return { training, intakes };
  },
  head: ({ loaderData, params }) =>
    seo({
      title: loaderData?.training?.title ?? "Formation",
      description: loaderData?.training?.summary || "Formation de Simplon Mauritanie.",
      path: `/formations/${params.slug}`,
      image: loaderData?.training?.imageUrl,
      type: "article",
      noindex: !loaderData?.training,
    }),
  component: function TrainingDetailRoute() {
    const { training, intakes } = Route.useLoaderData();
    return <TrainingDetailPage training={training} intakes={intakes} />;
  },
});
