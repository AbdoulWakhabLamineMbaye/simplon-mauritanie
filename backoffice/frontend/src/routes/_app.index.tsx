import { createFileRoute } from "@tanstack/react-router";

import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { pageTitle } from "@/lib/page-title";

export const Route = createFileRoute("/_app/")({
  head: () => ({ meta: [{ title: pageTitle("Tableau de bord") }] }),
  component: function RouteComponent() {
    return <DashboardPage />;
  },
});
