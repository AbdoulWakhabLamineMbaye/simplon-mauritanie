import { createFileRoute } from "@tanstack/react-router";

import { ContactPage } from "@/features/contact/ContactPage";
import { publicApi } from "@/lib/api/public";
import { settleOrNull } from "@/lib/content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  loader: () => settleOrNull(publicApi.page("contact")),
  head: () =>
    seo({
      title: "Contact",
      description: "Écrivez à l’équipe de Simplon Mauritanie.",
      path: "/contact",
    }),
  component: function RouteComponent() {
    return <ContactPage page={Route.useLoaderData()} />;
  },
});
