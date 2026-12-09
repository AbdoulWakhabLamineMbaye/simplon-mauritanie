import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Inbox, Mail, MailOpen } from "lucide-react";

import {
  Badge,
  ErrorState,
  Loading,
  PageHeader,
  Panel,
  StatTile,
} from "@/components/shared/ui-kit";
import { errorMessage } from "@/lib/api/client";
import { dashboardApi, submissionsApi } from "@/lib/api/endpoints";
import { COLLECTIONS } from "@/lib/collections";
import { formatRelative } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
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
  const dashboard = useQuery({
    queryKey: queryKeys.dashboard.current(),
    queryFn: dashboardApi.get,
  });
  const meta = useQuery({
    queryKey: queryKeys.submissions.meta(),
    queryFn: submissionsApi.meta,
    enabled: Boolean(dashboard.data?.submissions),
  });
  const kindLabel = (kind: string) =>
    meta.data?.kinds.find((item) => item.kind === kind)?.label ?? kind;

  if (dashboard.isPending) return <Loading />;
  if (dashboard.isError)
    return (
      <ErrorState
        message={errorMessage(dashboard.error)}
        onRetry={() => void dashboard.refetch()}
      />
    );
  const { content, submissions, newsletter } = dashboard.data;

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Bonjour ${user.firstName || displayName(user)}`}
        description="Vue d’ensemble du site et des demandes reçues."
      />

      {(submissions || newsletter) && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {submissions && (
            <StatTile
              label="Demandes à lire"
              value={submissions.unread}
              detail={`${submissions.total} demande(s) au total`}
              Icon={MailOpen}
            />
          )}
          {submissions && (
            <StatTile
              label="Demandes reçues"
              value={submissions.total}
              detail="Hors corbeille"
              Icon={Inbox}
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
        </div>
      )}

      <Panel title="Contenus du site">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(content).map(([name, counts]) => {
            const collection = COLLECTIONS.find((item) => item.key === COUNTED[name]);
            if (!collection) return null;
            return (
              <li key={name}>
                <Link
                  to="/contenus/$collection"
                  params={{ collection: collection.key }}
                  className="flex items-center gap-3 rounded-xl border border-border p-4 transition hover:border-brand-green"
                >
                  <collection.Icon
                    className="size-5 shrink-0 text-brand-green"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block font-semibold">{collection.label}</span>
                    <span className="block text-xs text-muted-foreground">
                      {counts.published} publié(s) · {counts.draft} brouillon(s)
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Panel>

      {submissions && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <Panel title="Demandes par type">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 text-right font-medium">Total</th>
                  <th className="pb-2 text-right font-medium">À lire</th>
                </tr>
              </thead>
              <tbody>
                {submissions.byKind.map((row) => (
                  <tr key={row.kind} className="border-t border-border">
                    <td className="py-2">
                      <Link to="/demandes" search={{ kind: row.kind }} className="hover:underline">
                        {kindLabel(row.kind)}
                      </Link>
                    </td>
                    <td className="py-2 text-right tabular-nums">{row.total}</td>
                    <td className="py-2 text-right tabular-nums">{row.unread}</td>
                  </tr>
                ))}
                {submissions.byKind.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-muted-foreground">
                      Aucune demande pour le moment.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Panel>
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
                            className="size-2 rounded-full bg-brand-accent"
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
        </div>
      )}
    </div>
  );
}
