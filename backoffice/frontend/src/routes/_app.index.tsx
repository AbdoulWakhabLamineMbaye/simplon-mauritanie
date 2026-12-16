import { createFileRoute } from "@tanstack/react-router";

import { RouteError } from "@/components/layout/RouteError";
import { DashboardPage } from "@/features/dashboard/DashboardPage";

export const Route = createFileRoute("/_app/")({
  errorComponent: RouteError,
  component: function RouteComponent() {
    return <DashboardPage />;
  },
});
