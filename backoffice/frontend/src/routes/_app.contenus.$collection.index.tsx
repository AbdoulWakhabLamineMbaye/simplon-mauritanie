import { createFileRoute, notFound } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { CollectionList } from "@/features/content/ContentFeature";
import { findCollection } from "@/lib/collections";

export const Route = createFileRoute("/_app/contenus/$collection/")({
  loader: ({ params }) => {
    if (!findCollection(params.collection)) throw notFound();
  },
  component: function RouteComponent() {
    const collection = findCollection(Route.useParams().collection)!;
    return (
      <RequirePermission permission={collection.editPermission}>
        <CollectionList key={collection.key} collection={collection} />
      </RequirePermission>
    );
  },
});
