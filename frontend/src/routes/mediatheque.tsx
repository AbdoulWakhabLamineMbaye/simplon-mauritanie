import { createFileRoute } from "@tanstack/react-router";

import { MediaPage } from "@/features/misc/OtherPages";
import { publicApi } from "@/lib/api/public";
import { settle, settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/mediatheque")({
  loader: async () => {
    const [page, albums, press] = await Promise.all([
      settleOrNull(publicApi.page("media")),
      settle(publicApi.albums(), []),
      settle(publicApi.pressArticles(), []),
    ]);
    return { page, albums, press };
  },
  head: () =>
    seo({
      title: "Médiathèque",
      description: "Galerie photo et revue de presse de Simplon Mauritanie.",
      path: "/mediatheque",
    }),
  component: function MediaRoute() {
    const { page, albums, press } = Route.useLoaderData();
    return <MediaPage page={page} albums={albums} press={press} />;
  },
});
