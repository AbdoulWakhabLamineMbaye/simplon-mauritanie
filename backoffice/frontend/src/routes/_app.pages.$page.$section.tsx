import { createFileRoute } from "@tanstack/react-router";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { SectionEditor } from "@/features/pages/PagesFeature";

export const Route = createFileRoute("/_app/pages/$page/$section")({
  component: function RouteComponent() {
    const { page, section } = Route.useParams();
    return (
      <RequirePermission permission="content.edit">
        <SectionEditor key={`${page}.${section}`} pageId={page} sectionKey={section} />
      </RequirePermission>
    );
  },
});
