import { useQueries, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Eye, FileText, Inbox, Mail, MailOpen, MousePointerClick, Plus } from "lucide-react";

import {
  Badge,
  ErrorState,
  Loading,
  PageHeader,
  Panel,
  StatTile,
} from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";
import {
  ContentStatusChart,
  SubmissionsByKindChart,
  SubmissionsStatusChart,
  SubmissionsTrendChart,
  WeeklySubmissionsChart,
  type ContentStatusRow,
} from "@/features/dashboard/DashboardCharts";
import { errorMessage } from "@/lib/api/client";
import type { SubmissionKind } from "@/lib/api/types";
import { COLLECTIONS, findCollection, type CollectionDefinition } from "@/lib/collections";
import { DEADLINE_ALERT_DAYS, deadlineAlerts, type DeadlineAlert } from "@/lib/deadline-alerts";
import { formatDate, formatDateTime, formatNumber, formatRelative } from "@/lib/format";
import {
  AUDIENCE_REFRESH_MS,
  audienceReportQuery,
  contentListQuery,
  dashboardQuery,
  submissionsMetaQuery,
} from "@/lib/queries";
import { displayName, hasPermission, useCurrentUser } from "@/lib/session";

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

const INTAKES = findCollection("rentrees")!;
const JOB_OFFERS = findCollection("offres")!;

/** Libellé du raccourci de création : « Nouvelle actualité », « Nouveau projet », « Nouvel album »… */
function createActionLabel(collection: CollectionDefinition): string {
  if (collection.article === "une") return `Nouvelle ${collection.singular}`;
  const elides = /^[aeiouàâäéèêëîïôöùûüh]/i.test(collection.singular);
  return `${elides ? "Nouvel" : "Nouveau"} ${collection.singular}`;
}

function deadlineBadgeLabel(daysLeft: number): string {
  if (daysLeft <= 0) return "Aujourd’hui";
  if (daysLeft === 1) return "Demain";
  return `Dans ${daysLeft} jours`;
}

function formatClosingDate(kind: DeadlineAlert["kind"], value: string): string {
  if (kind === "intake") return formatDateTime(value);
  // L'API renvoie le jour de clôture d'une offre à minuit UTC (« 2026-12-20T00:00:00.000Z ») :
  // on lit ce jour calendaire à midi (local) pour éviter un décalage de jour selon le fuseau.
  return formatDate(/^\d{4}-\d{2}-\d{2}/.test(value) ? `${value.slice(0, 10)}T12:00:00` : value);
}

/** Tableau de bord : contenus publiés, demandes à traiter et audience, selon les droits de l'utilisateur. */
export function DashboardPage() {
  const user = useCurrentUser();
  const dashboard = useQuery(dashboardQuery());
  // Le rapport GA4 est chargé à part : le reste du tableau de bord s'affiche sans attendre Google.
  const audience = useQuery({
    ...audienceReportQuery(),
    enabled: hasPermission(user, "audience.manage"),
  });
  const analytics = audience.data;
  const meta = useQuery({
    ...submissionsMetaQuery(),
    enabled: Boolean(dashboard.data?.submissions),
  });
  const canManageContent = hasPermission(user, "content.edit");
  // Les dates de clôture ne sont pas dans les compteurs : on réutilise le cache des listes.
  // Les « jours restants » sont recalculés à chaque rafraîchissement des compteurs ; les listes
  // elles-mêmes changent rarement, d'où une cadence plus lente (listes complètes, non paginées).
  const [intakes, offers] = useQueries({
    queries: [
      {
        ...contentListQuery(INTAKES),
        enabled: canManageContent,
        refetchInterval: AUDIENCE_REFRESH_MS,
      },
      {
        ...contentListQuery(JOB_OFFERS),
        enabled: canManageContent,
        refetchInterval: AUDIENCE_REFRESH_MS,
      },
    ],
  });
  const kindLabel = (kind: SubmissionKind) =>
    meta.data?.kinds.find((item) => item.kind === kind)?.label ?? kind;
  const statusLabel = (status: string) =>
    meta.data?.kinds.flatMap((item) => item.statuses).find((option) => option.value === status)
      ?.label ?? status;

  if (dashboard.isPending) return <Loading />;
  // Seul l'échec du premier chargement remplace la page : si un rafraîchissement automatique échoue,
  // les derniers chiffres connus restent affichés.
  if (dashboard.isLoadingError)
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
  // Un raccourci par collection que la personne peut créer, sans appel supplémentaire.
  const quickActions = COLLECTIONS.filter((collection) =>
    hasPermission(user, collection.editPermission),
  );
  const alerts = canManageContent
    ? deadlineAlerts(intakes.data ?? [], offers.data ?? [], new Date())
    : [];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Bonjour ${user.firstName || displayName(user)} 👋`}
        description="Vue d’ensemble du site, des demandes reçues et de l’audience."
      />

      {alerts.length > 0 && (
        <Panel
          title="Échéances proches"
          actions={
            <span className="text-sm text-muted-foreground">
              Rentrées ouvertes et offres qui expirent dans les {DEADLINE_ALERT_DAYS} jours
            </span>
          }
        >
          <ul className="divide-y divide-border">
            {alerts.map((alert) => (
              <li key={`${alert.collection}-${alert.id}`}>
                <Link
                  to="/contenus/$collection/$id"
                  params={{ collection: alert.collection, id: alert.id }}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <Badge>{alert.kindLabel}</Badge>
                      <span className="font-semibold">{alert.title}</span>
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      Clôture le {formatClosingDate(alert.kind, alert.closesAtValue)}
                    </span>
                  </span>
                  <Badge tone={alert.daysLeft <= 2 ? "accent" : "pending"}>
                    {deadlineBadgeLabel(alert.daysLeft)}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {quickActions.length > 0 && (
        <Panel title="Actions rapides">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {quickActions.map((collection) => {
              const Icon = collection.Icon;
              return (
                <Button
                  key={collection.key}
                  asChild
                  variant="outline"
                  className="h-auto justify-start whitespace-normal rounded-xl px-4 py-3 text-left"
                >
                  <Link
                    to="/contenus/$collection/$id"
                    params={{ collection: collection.key, id: "nouveau" }}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-accent-soft text-brand-accent">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 font-semibold">
                      {createActionLabel(collection)}
                    </span>
                    <Plus className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </Button>
              );
            })}
          </div>
        </Panel>
      )}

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

      {analytics && (
        <Panel
          title="Rapport d’audience"
          actions={
            <span className="text-sm text-muted-foreground">
              Google Analytics 4 · 30 derniers jours
            </span>
          }
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-muted-foreground">Visites</p>
                  <MousePointerClick
                    className="size-4 shrink-0 text-brand-green"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-3 text-3xl font-extrabold tabular-nums text-foreground">
                  {formatNumber(analytics.visits)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Sessions sur 30 jours</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-muted-foreground">Pages vues</p>
                  <Eye className="size-4 shrink-0 text-brand-green" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-extrabold tabular-nums text-foreground">
                  {formatNumber(analytics.pageViews)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Sur 30 jours</p>
              </div>
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground">Sources</h3>
              {analytics.sources.length > 0 ? (
                <ul className="mt-3 space-y-3">
                  {analytics.sources.map((source) => {
                    const share =
                      analytics.visits > 0
                        ? Math.min(100, Math.round((source.visits / analytics.visits) * 100))
                        : 0;
                    return (
                      <li key={source.source}>
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                          <span
                            className="truncate font-medium text-foreground"
                            title={source.source}
                          >
                            {source.source}
                          </span>
                          <span className="shrink-0 tabular-nums text-muted-foreground">
                            {formatNumber(source.visits)}
                          </span>
                        </div>
                        <div
                          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
                          aria-hidden="true"
                        >
                          <div
                            className="h-full rounded-full bg-brand-green"
                            style={{ width: `${share}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">Aucune source sur la période.</p>
              )}
            </div>
          </div>
        </Panel>
      )}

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

      {submissions && (
        <Panel
          title="Évolution des demandes par semaine"
          actions={<span className="text-sm text-muted-foreground">8 dernières semaines</span>}
        >
          <WeeklySubmissionsChart weeks={submissions.weekly} labelFor={kindLabel} />
        </Panel>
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

      {submissions && (
        <Panel
          title="Dernières demandes"
          actions={
            <Link
              to="/demandes"
              className="text-sm font-semibold text-primary hover:underline dark:text-brand-green"
            >
              Tout voir
            </Link>
          }
        >
          <ul className="divide-y divide-border">
            {submissions.latest.map((submission) => (
              <li key={submission.id}>
                <Link
                  to="/demandes/$id"
                  params={{ id: submission.id }}
                  className="flex items-center justify-between gap-4 py-3 hover:text-primary"
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 font-semibold">
                      {!submission.readAt && (
                        <span
                          className="size-2 shrink-0 rounded-full bg-brand-accent"
                          role="img"
                          aria-label="Non lue"
                        />
                      )}
                      <span className="truncate">{submission.fullName}</span>
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {submission.subject}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <Badge>{kindLabel(submission.kind)}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatRelative(submission.createdAt)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
            {submissions.latest.length === 0 && (
              <li className="py-4 text-center text-sm text-muted-foreground">
                Aucune demande pour le moment.
              </li>
            )}
          </ul>
        </Panel>
      )}
    </div>
  );
}
