import { createFileRoute } from "@tanstack/react-router";

import { UnsubscribePage } from "@/features/misc/UnsubscribePage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/newsletter/desinscription")({
  validateSearch: (search: Record<string, unknown>): { token?: string } =>
    typeof search["token"] === "string" ? { token: search["token"] } : {},
  head: () =>
    seo({
      title: "Désinscription",
      description: "Désinscription de la newsletter.",
      path: "/newsletter/desinscription",
      noindex: true,
    }),
  component: function RouteComponent() {
    return <UnsubscribePage token={Route.useSearch().token} />;
  },
});
