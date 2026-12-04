import { createFileRoute } from "@tanstack/react-router";

import { TrainingDetailPage } from "@/features/trainings/TrainingsPages";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/formations_/$slug")({
  loader: async ({ params }) => {
    // Formations et catégories : colonne « Catégories » et bloc « Voir plus de formations ».
    const [training, intakes, trainings, categories] = await Promise.all([
      settleOrNull(publicApi.training(params.slug)),
      settle(publicApi.intakes(), []),
      settle(publicApi.trainings(), []),
      settle(publicApi.trainingCategories(), []),
    ]);
    return { training, intakes, trainings, categories };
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
    const { training, intakes, trainings, categories } = Route.useLoaderData();
    return (
      <TrainingDetailPage
        training={training}
        intakes={intakes}
        trainings={trainings}
        categories={categories}
      />
    );
  },
});
