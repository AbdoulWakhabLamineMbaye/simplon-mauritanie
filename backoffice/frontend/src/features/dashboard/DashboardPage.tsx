import { useQuery } from "@tanstack/react-query";
import { FileText, Inbox, Mail, MailOpen } from "lucide-react";

import { ErrorState, Loading, PageHeader, Panel, StatTile } from "@/components/shared/ui-kit";
import {
  ContentStatusChart,
  SubmissionsByKindChart,
  SubmissionsStatusChart,
  SubmissionsTrendChart,
  type ContentStatusRow,
} from "@/features/dashboard/DashboardCharts";
import { errorMessage } from "@/lib/api/client";
import type { SubmissionKind } from "@/lib/api/types";
import { COLLECTIONS } from "@/lib/collections";
import { dashboardQuery, submissionsMetaQuery } from "@/lib/queries";
import { displayName, useCurrentUser } from "@/lib/session";

// Correspondance entre les compteurs de l'API et les collections du back-office.
const COUNTED: Record<string, string> = {
  trainings: "formations",
  intakes: "rentrees",
  projects: "projets",
  articles: "actualites",
  testimonials: "temoignages",
  partners: "partenaires",
  jobOffers: "offres",
};

/** Tableau de bord : contenus publiés, demandes à traiter et audience, selon les droits de l'utilisateur. */
export function DashboardPage() {
  const user = useCurrentUser();
  const dashboard = useQuery(dashboardQuery());
  const meta = useQuery({
    ...submissionsMetaQuery(),
    enabled: Boolean(dashboard.data?.submissions),
  });
  const kindLabel = (kind: SubmissionKind) =>
    meta.data?.kinds.find((item) => item.kind === kind)?.label ?? kind;
  const statusLabel = (status: string) =>
    meta.data?.kinds.flatMap((item) => item.statuses).find((option) => option.value === status)
      ?.label ?? status;

  if (dashboard.isPending) return <Loading />;
  if (dashboard.isError)
    return (
      <ErrorState
        message={errorMessage(dashboard.error)}
        onRetry={() => void dashboard.refetch()}
      />
    );
  const { content, submissions, newsletter } = dashboard.data;

  // Une ligne par collection affichée au tableau de bord, dans l'ordre du menu.
  const contentRows: ContentStatusRow[] = Object.entries(content).flatMap(([name, counts]) => {
    const collection = COLLECTIONS.find((item) => item.key === COUNTED[name]);
    return collection
      ? [{ collection, published: counts.published ?? 0, draft: counts.draft ?? 0 }]
      : [];
  });
  const publishedTotal = contentRows.reduce((sum, row) => sum + row.published, 0);
  const draftTotal = contentRows.reduce((sum, row) => sum + row.draft, 0);

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Bonjour ${user.firstName || displayName(user)} 👋`}
        description="Vue d’ensemble du site, des demandes reçues et de l’audience."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {submissions && (
          <StatTile
            label="Demandes reçues"
            value={submissions.total}
            detail="Hors corbeille"
            Icon={Inbox}
          />
        )}
        {submissions && (
          <StatTile
            label="Demandes à lire"
            value={submissions.unread}
            detail={
              submissions.unread === submissions.total
                ? "Toutes à traiter"
                : `${submissions.total - submissions.unread} déjà lue(s)`
            }
            Icon={MailOpen}
          />
        )}
        {newsletter && (
          <StatTile
            label="Abonnés newsletter"
            value={newsletter.activeSubscribers}
            detail="Abonnements actifs"
            Icon={Mail}
          />
        )}
        <StatTile
          label="Contenus publiés"
          value={publishedTotal}
          detail={`${draftTotal} brouillon(s)`}
          Icon={FileText}
        />
      </div>

      {submissions && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Panel
            title="Demandes reçues"
            className="lg:col-span-2"
            actions={<span className="text-sm text-muted-foreground">30 derniers jours</span>}
          >
            <SubmissionsTrendChart trend={submissions.trend} />
          </Panel>
          <Panel title="Répartition par type">
            <SubmissionsByKindChart rows={submissions.byKind} labelFor={kindLabel} />
          </Panel>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Contenus du site" className={submissions ? "lg:col-span-2" : "lg:col-span-3"}>
          <ContentStatusChart rows={contentRows} />
        </Panel>
        {submissions && (
          <Panel title="Traitement des demandes">
            <SubmissionsStatusChart rows={submissions.byStatus} labelFor={statusLabel} />
          </Panel>
        )}
      </div>
    </div>
  );
}
