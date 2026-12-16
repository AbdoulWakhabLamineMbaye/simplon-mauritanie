import { createFileRoute, notFound } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { CollectionEditor } from "@/features/content/ContentFeature";
import { findCollection } from "@/lib/collections";

export const Route = createFileRoute("/_app/contenus/$collection/$id")({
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
