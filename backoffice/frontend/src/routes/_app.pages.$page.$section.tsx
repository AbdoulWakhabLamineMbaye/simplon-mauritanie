import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { RouteError } from "@/components/layout/RouteError";
import { SectionEditor } from "@/features/pages/PagesFeature";

export const Route = createFileRoute("/_app/pages/$page/$section")({
  errorComponent: RouteError,
  component: function RouteComponent() {
    const { page, section } = Route.useParams();
    return (
      <RequirePermission permission="content.edit">
        <SectionEditor key={`${page}.${section}`} pageId={page} sectionKey={section} />
      </RequirePermission>
    );
  },
});
