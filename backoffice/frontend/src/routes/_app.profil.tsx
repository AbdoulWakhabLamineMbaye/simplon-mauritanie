import { createFileRoute } from "@tanstack/react-router";

import { RouteError } from "@/components/layout/RouteError";
import { ProfilePage } from "@/features/admin/AdminFeatures";

export const Route = createFileRoute("/_app/profil")({
  errorComponent: RouteError,
  component: function RouteComponent() {
    return <ProfilePage />;
  },
});
