import { createFileRoute } from "@tanstack/react-router";

import { ArticleDetailPage } from "@/features/news/NewsPages";
import { publicApi } from "@/lib/api/public";
import { settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/actualites_/$slug")({
  loader: async ({ params }) => ({ article: await settleOrNull(publicApi.article(params.slug)) }),
  head: ({ loaderData, params }) =>
    seo({
      title: loaderData?.article?.title ?? "Actualité",
      description: loaderData?.article?.excerpt || "Actualité de Simplon Mauritanie.",
      path: `/actualites/${params.slug}`,
      image: loaderData?.article?.coverImageUrl,
      type: "article",
      noindex: !loaderData?.article,
    }),
  component: function ArticleRoute() {
    return <ArticleDetailPage article={Route.useLoaderData().article} />;
  },
});
