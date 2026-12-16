import { createFileRoute } from "@tanstack/react-router";

import { ProfilePage } from "@/features/admin/AdminFeatures";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/_app/profil")({
  head: () => ({ meta: [{ title: pageTitle("Mon profil") }] }),
  component: function RouteComponent() {
    return <ProfilePage />;
  },
});
