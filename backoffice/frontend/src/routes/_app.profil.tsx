import { createFileRoute } from "@tanstack/react-router";

import { ProfilePage } from "@/features/admin/AdminFeatures";

export const Route = createFileRoute("/_app/profil")({
  component: function RouteComponent() {
    return <ProfilePage />;
  },
});
