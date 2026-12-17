import { createFileRoute, notFound } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { CollectionEditor } from "@/features/content/ContentFeature";
import { findCollection } from "@/lib/collections";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/_app/contenus/$collection/$id")({
  head: ({ match }) => {
    const collection = findCollection(match.params.collection);
    if (!collection) return { meta: [{ title: pageTitle("Page introuvable") }] };
    const screen =
      match.params.id === "nouveau"
        ? `Nouveau : ${collection.singular}`
        : `Modifier ${collection.article} ${collection.singular}`;
    return { meta: [{ title: pageTitle(screen) }] };
  },
  loader: ({ params }) => {
    if (!findCollection(params.collection)) throw notFound();
  },
  component: function RouteComponent() {
    const { collection: key, id } = Route.useParams();
    const collection = findCollection(key)!;
    return (
      <RequirePermission permission={collection.editPermission}>
        <CollectionEditor key={`${key}.${id}`} collection={collection} itemId={id} />
      </RequirePermission>
    );
  },
});
