import { createFileRoute, notFound } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { CollectionList, type CollectionSearch } from "@/features/content/ContentFeature";
import type { PublicationStatus } from "@/lib/api/types";
import { findCollection } from "@/lib/collections";
import { readChoice, readPage, readText } from "@/lib/filters";

const STATUSES: readonly PublicationStatus[] = ["published", "draft"];

export const Route = createFileRoute("/_app/contenus/$collection/")({
  validateSearch: (search: Record<string, unknown>): CollectionSearch => {
    const text = readText(search["search"]);
    const status = readChoice(search["status"], STATUSES);
    const page = readPage(search["page"]);

    return {
      ...(text ? { search: text } : {}),
      ...(status ? { status } : {}),
      ...(page ? { page } : {}),
    };
  },
  loader: ({ params }) => {
    if (!findCollection(params.collection)) throw notFound();
  },
  component: function RouteComponent() {
    const collection = findCollection(Route.useParams().collection)!;
    return (
      <RequirePermission permission={collection.editPermission}>
        <CollectionList key={collection.key} collection={collection} filters={Route.useSearch()} />
      </RequirePermission>
    );
  },
});
