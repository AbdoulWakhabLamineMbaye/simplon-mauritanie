import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { Link, linkOptions, useNavigate } from "@tanstack/react-router";
import { Download, FileText, Mail, Phone, RotateCcw, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Breadcrumb } from "@/components/shared/breadcrumb";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FilterBar, type FilterField } from "@/components/shared/filter-bar";
import {
  Badge,
  ConfirmButton,
  EmptyState,
  ErrorState,
  FieldError,
  Loading,
  PageHeader,
  Panel,
} from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiFieldErrors, downloadFile, errorMessage, withoutFieldErrors } from "@/lib/api/client";
import { submissionsApi } from "@/lib/api/endpoints";
import type { Submission, SubmissionKind, SubmissionsMeta } from "@/lib/api/types";
import { useFilterNavigation } from "@/lib/filters";
import { formatBytes, formatDateTime, formatPercent, formatRelative } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import {
  submissionDetailQuery,
  submissionStatsQuery,
  submissionsListQuery,
  submissionsMetaQuery,
} from "@/lib/queries";
import { cn } from "@/lib/utils";

/**
 * Une demande a changé : listes, statistiques, cloche et tableau de bord sont à recharger. Pas `all()` : la
 * fiche ouverte (déjà à jour) et les métadonnées (fixes) seraient rechargées à chaque ouverture.
 */
function invalidateSubmissions(queryClient: QueryClient) {
  for (const queryKey of [
    queryKeys.submissions.lists(),
    queryKeys.submissions.statsAll(),
    queryKeys.notifications.all(),
    queryKeys.dashboard.current(),
  ]) {
    void queryClient.invalidateQueries({ queryKey });
  }
}

function useMeta() {
  return useQuery(submissionsMetaQuery());
}

function kindInfo(meta: SubmissionsMeta | undefined, kind: SubmissionKind) {
  return meta?.kinds.find((item) => item.kind === kind);
}

function statusLabel(meta: SubmissionsMeta | undefined, kind: SubmissionKind, status: string) {
  return kindInfo(meta, kind)?.statuses.find((item) => item.value === status)?.label ?? status;
}

function formatAnswer(meta: SubmissionsMeta | undefined, key: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Oui" : "Non";
  if (Array.isArray(value)) return value.join(", ") || "—";
  return meta?.valueLabels[key]?.[String(value)] ?? String(value);
}

export interface InboxSearch {
  kind?: SubmissionKind | undefined;
  status?: string | undefined;
  search?: string | undefined;
  unread?: boolean | undefined;
  trashed?: boolean | undefined;
  page?: number | undefined;
}

/** Boîte de réception : toutes les demandes du site, filtrables, avec actions groupées. */
export function InboxPage({ filters }: { filters: InboxSearch }) {
  const queryClient = useQueryClient();
  const meta = useMeta();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const list = useQuery({
    ...submissionsListQuery(filters),
    placeholderData: keepPreviousData,
  });

  const setFilters = useFilterNavigation("/demandes", filters);

  useEffect(() => setSelected(new Set()), [filters]);

  const trash = useMutation({
    mutationFn: () => submissionsApi.trash([...selected]),
    onSuccess: ({ trashed }) => {
      toast.success(`${trashed} demande(s) mise(s) à la corbeille.`);
      invalidateSubmissions(queryClient);
    },
    onError: (cause) => toast.error(errorMessage(cause)),
  });

  const kind = filters.kind;
  const statuses = kind ? (kindInfo(meta.data, kind)?.statuses ?? []) : [];
  const pageCount = list.data ? Math.max(1, Math.ceil(list.data.total / list.data.pageSize)) : 1;
  const page = filters.page ?? 1;
  // Comme le journal : une page vidée (corbeille) ou hors limites revient à la dernière page.
  useEffect(() => {
    if (!list.data || list.isPlaceholderData) return;
    if (page > pageCount) setFilters({ page: pageCount }, { replace: true });
  }, [list.data, list.isPlaceholderData, page, pageCount, setFilters]);

  const statusField: FilterField<InboxSearch>[] =
    statuses.length > 0
      ? [
          {
            type: "select",
            key: "status",
            label: "Statut",
            allLabel: "Tous les statuts",
            options: statuses.map((status) => ({ value: status.value, label: status.label })),
          },
        ]
      : [];
  const fields: FilterField<InboxSearch>[] = [
    {
      type: "search",
      key: "search",
      label: "Rechercher",
      placeholder: "Nom, e-mail, téléphone, objet…",
    },
    ...statusField,
    { type: "checkbox", key: "unread", label: "Non lues" },
    { type: "checkbox", key: "trashed", label: "Corbeille" },
  ];
  const columns: DataTableColumn<Submission>[] = [
    {
      key: "demande",
      header: "Demande",
      cell: (submission) => (
        <Link
          to="/demandes/$id"
          params={{ id: submission.id }}
          className="flex min-w-0 items-center justify-between gap-4 rounded-lg px-2 py-1 hover:bg-muted/60"
        >
          <span className="min-w-0">
            <span className={cn("flex items-center gap-2", !submission.readAt && "font-bold")}>
              {!submission.readAt && (
                <span
                  className="size-2 shrink-0 rounded-full bg-brand-accent"
                  aria-label="Non lue"
                />
              )}
              <span className="truncate">{submission.fullName}</span>
              <span className="hidden truncate text-sm font-normal text-muted-foreground sm:inline">
                · {submission.email}
              </span>
            </span>
            <span className="block truncate text-sm text-muted-foreground">
              {submission.subject}
            </span>
          </span>
        </Link>
      ),
    },
    ...(kind
      ? []
      : [
          {
            key: "type",
            header: "Type",
            cell: (submission: Submission) => (
              <Badge>{kindInfo(meta.data, submission.kind)?.label ?? submission.kind}</Badge>
            ),
          },
        ]),
    {
      key: "statut",
      header: "Statut",
      cell: (submission) => (
        <Badge tone={submission.status === "new" ? "accent" : "neutral"}>
          {statusLabel(meta.data, submission.kind, submission.status)}
        </Badge>
      ),
    },
    {
      key: "recu",
      header: "Reçue",
      cell: (submission) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatRelative(submission.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={filters.trashed ? "Corbeille" : "Boîte de réception"}
        description="Candidatures, messages et demandes de partenariat envoyés depuis le site."
        actions={
          kind && (
            <>
              <Button
                variant="outline"
                onClick={() =>
                  void downloadFile(
                    submissionsApi.exportPath(kind, "xlsx", filters),
                    "export.xlsx",
                  ).catch((e: unknown) => toast.error(errorMessage(e)))
                }
              >
                <Download className="size-4" /> Excel
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  void downloadFile(
                    submissionsApi.exportPath(kind, "csv", filters),
                    "export.csv",
                  ).catch((e: unknown) => toast.error(errorMessage(e)))
                }
              >
                <Download className="size-4" /> CSV
              </Button>
            </>
          )
        }
      />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Type de demande">
        <button
          type="button"
          role="tab"
          aria-selected={!kind}
          onClick={() => setFilters({ kind: undefined, status: undefined })}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-semibold",
            !kind
              ? "bg-primary text-primary-foreground dark:bg-brand-green dark:text-primary"
              : "bg-card hover:bg-muted",
          )}
        >
          Toutes
        </button>
        {meta.data?.kinds.map((item) => (
          <button
            key={item.kind}
            type="button"
            role="tab"
            aria-selected={kind === item.kind}
            onClick={() => setFilters({ kind: item.kind, status: undefined })}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold",
              kind === item.kind
                ? "bg-primary text-primary-foreground dark:bg-brand-green dark:text-primary"
                : "bg-card hover:bg-muted",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <Panel>
        <FilterBar
          fields={fields}
          values={{
            search: filters.search,
            status: filters.status,
            unread: filters.unread,
            trashed: filters.trashed,
          }}
          onChange={setFilters}
          actions={
            selected.size > 0 &&
            !filters.trashed && (
              <ConfirmButton
                title={`Mettre ${selected.size} demande(s) à la corbeille ?`}
                description="Elles restent restaurables depuis la corbeille."
                confirmLabel="Mettre à la corbeille"
                onConfirm={() => trash.mutateAsync()}
              >
                <Trash2 className="size-4" /> Corbeille ({selected.size})
              </ConfirmButton>
            )
          }
        />

        {list.isPending && <Loading />}
        {list.isError && (
          <ErrorState message={errorMessage(list.error)} onRetry={() => void list.refetch()} />
        )}
        {list.data?.items.length === 0 && (
          <EmptyState
            title="Aucune demande"
            description="Les demandes envoyées depuis le site apparaîtront ici."
          />
        )}
        {list.data && list.data.items.length > 0 && (
          <DataTable<Submission>
            columns={columns}
            data={list.data.items}
            getRowId={(submission) => submission.id}
            caption="Demandes"
            selectable={!filters.trashed}
            selectedIds={selected}
            onSelectionChange={setSelected}
            selectionLabel={(submission) => `Sélectionner la demande de ${submission.fullName}`}
            pagination={{
              currentPage: list.data.page,
              totalPages: pageCount,
              onPageChange: (page) => setFilters({ page }),
            }}
          />
        )}
      </Panel>
    </div>
  );
}

/** Détail d'une demande : réponses, pièces jointes, statut de traitement, notes internes, corbeille. */
export function SubmissionDetail({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const meta = useMeta();
  const detail = useQuery(submissionDetailQuery(id));
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!detail.data) return;
    setStatus(detail.data.status);
    setNotes(detail.data.notes);
    // L'ouverture marque la demande comme lue : listes, compteurs et cloche sont rafraîchis.
    invalidateSubmissions(queryClient);
  }, [detail.data, queryClient]);

  const refresh = (submission?: Submission) => {
    if (submission) queryClient.setQueryData(submissionDetailQuery(id).queryKey, submission);
    invalidateSubmissions(queryClient);
  };

  const save = useMutation({
    mutationFn: () => submissionsApi.update(id, { status, notes }),
    onMutate: () => setFieldErrors({}),
    onSuccess: (submission) => {
      toast.success("Demande mise à jour.");
      refresh(submission);
    },
    onError: (cause) => {
      setFieldErrors(apiFieldErrors(cause));
      toast.error(errorMessage(cause));
    },
  });

  if (detail.isPending) return <Loading />;
  if (detail.isError)
    return (
      <ErrorState message={errorMessage(detail.error)} onRetry={() => void detail.refetch()} />
    );
  const submission = detail.data;
  const info = kindInfo(meta.data, submission.kind);

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Boîte de réception", link: linkOptions({ to: "/demandes" }) },
          { label: `Demande de ${submission.fullName}` },
        ]}
      />
      <PageHeader
        title={submission.fullName}
        description={`${info?.label ?? submission.kind} · reçue le ${formatDateTime(submission.createdAt)}`}
      />
      {submission.deletedAt && (
        <p role="status" className="rounded-xl bg-chart-4/10 p-4 text-sm font-medium">
          Cette demande est à la corbeille depuis le {formatDateTime(submission.deletedAt)}.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Panel title="Coordonnées">
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-brand-green" />{" "}
                <a href={`mailto:${submission.email}`} className="hover:underline">
                  {submission.email}
                </a>
              </li>
              {submission.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="size-4 text-brand-green" />{" "}
                  <a href={`tel:${submission.phone}`} className="hover:underline">
                    {submission.phone}
                  </a>
                </li>
              )}
              <li>
                <span className="text-muted-foreground">Objet : </span>
                {submission.subject}
              </li>
            </ul>
          </Panel>
          <Panel title="Réponses">
            <dl className="grid gap-4 sm:grid-cols-2">
              {(
                info?.fields ?? Object.keys(submission.data).map((key) => ({ key, label: key }))
              ).map((field) => (
                <div
                  key={field.key}
                  className={cn(
                    String(submission.data[field.key] ?? "").length > 80 && "sm:col-span-2",
                  )}
                >
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {field.label}
                  </dt>
                  <dd className="mt-1 whitespace-pre-line text-sm">
                    {formatAnswer(meta.data, field.key, submission.data[field.key])}
                  </dd>
                </div>
              ))}
            </dl>
          </Panel>
          {submission.attachments.length > 0 && (
            <Panel title="Pièces jointes">
              <ul className="space-y-2">
                {submission.attachments.map((file) => (
                  <li key={file.id}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        void downloadFile(
                          submissionsApi.attachmentPath(submission.id, file.id),
                          file.fileName,
                        ).catch((cause: unknown) => toast.error(errorMessage(cause)))
                      }
                    >
                      <FileText className="size-4" /> {file.fileName} ({formatBytes(file.sizeBytes)}
                      )
                    </Button>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
        <aside className="space-y-4">
          <Panel title="Traitement">
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                save.mutate();
              }}
            >
              <div className="space-y-2">
                <label htmlFor="submission-status" className="block text-sm font-semibold">
                  Statut
                </label>
                <select
                  id="submission-status"
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setFieldErrors((current) => withoutFieldErrors(current, "status"));
                  }}
                  aria-invalid={Boolean(fieldErrors["status"]) || undefined}
                  aria-describedby={fieldErrors["status"] ? "submission-status-error" : undefined}
                  className={cn(
                    "h-10 w-full rounded-md border border-input bg-background px-3 font-normal",
                    fieldErrors["status"] && "border-destructive",
                  )}
                >
                  {info?.statuses.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <FieldError id="submission-status-error" message={fieldErrors["status"]} />
              </div>
              <div className="space-y-2">
                <label htmlFor="submission-notes" className="block text-sm font-semibold">
                  Notes internes
                </label>
                <Textarea
                  id="submission-notes"
                  rows={6}
                  value={notes}
                  onChange={(event) => {
                    setNotes(event.target.value);
                    setFieldErrors((current) => withoutFieldErrors(current, "notes"));
                  }}
                  placeholder="Visibles uniquement par l’équipe."
                  aria-invalid={Boolean(fieldErrors["notes"]) || undefined}
                  aria-describedby={fieldErrors["notes"] ? "submission-notes-error" : undefined}
                  className={cn("font-normal", fieldErrors["notes"] && "border-destructive")}
                />
                <FieldError id="submission-notes-error" message={fieldErrors["notes"]} />
              </div>
              <Button type="submit" disabled={save.isPending} className="w-full">
                <Save className="size-4" /> Enregistrer
              </Button>
            </form>
          </Panel>
          <Panel title="Actions">
            <div className="flex flex-col gap-2">
              {submission.deletedAt ? (
                <Button
                  variant="outline"
                  onClick={async () => {
                    try {
                      const { submission: restored } = await submissionsApi.restore(submission.id);
                      toast.success("Demande restaurée.");
                      refresh(restored);
                    } catch (cause) {
                      toast.error(errorMessage(cause));
                    }
                  }}
                >
                  <RotateCcw className="size-4" /> Restaurer
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={async () => {
                    try {
                      await submissionsApi.trash([submission.id]);
                      toast.success("Demande mise à la corbeille.");
                      await detail.refetch();
                      refresh();
                    } catch (cause) {
                      toast.error(errorMessage(cause));
                    }
                  }}
                >
                  <Trash2 className="size-4" /> Mettre à la corbeille
                </Button>
              )}
              <ConfirmButton
                title="Supprimer définitivement ?"
                description="La demande et ses pièces jointes seront effacées sans retour possible (droit à l’effacement)."
                confirmLabel="Supprimer définitivement"
                onConfirm={async () => {
                  try {
                    await submissionsApi.delete(submission.id);
                    toast.success("Demande supprimée définitivement.");
                    refresh();
                    await navigate({ to: "/demandes" });
                  } catch (cause) {
                    toast.error(errorMessage(cause));
                  }
                }}
                size="default"
              >
                Supprimer définitivement
              </ConfirmButton>
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

export interface InboxStatsSearch {
  kind?: SubmissionKind | undefined;
}

/** Statistiques des demandes : par statut et selon les regroupements propres à chaque formulaire. */
export function InboxStatsPage({ filters }: { filters: InboxStatsSearch }) {
  const meta = useMeta();
  const kind = filters.kind;
  const stats = useQuery(submissionStatsQuery(kind));
  const setFilters = useFilterNavigation("/demandes/statistiques", filters);
  const kindFields: FilterField<InboxStatsSearch>[] = [
    {
      type: "select",
      key: "kind",
      label: "Type de demande",
      allLabel: "Tous les types",
      options: (meta.data?.kinds ?? []).map((item) => ({
        value: item.kind,
        label: item.label,
      })),
    },
  ];
  const info = kind ? kindInfo(meta.data, kind) : undefined;
  const fieldLabel = (key: string) =>
    key === "subject" ? "Objet" : (info?.fields.find((field) => field.key === key)?.label ?? key);

  const Table = ({
    title,
    rows,
    format,
  }: {
    title: string;
    rows: { value: string; count: number }[];
    format: (value: string) => string;
  }) => {
    const total = rows.reduce((sum, row) => sum + row.count, 0);
    return (
      <Panel title={title}>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune donnée.</p>
        ) : (
          <table className="w-full text-sm">
            <tbody>
              {rows.map((row) => (
                <tr key={row.value} className="border-b border-border last:border-0">
                  <td className="py-2 pr-4">{format(row.value) || "Non renseigné"}</td>
                  <td className="py-2 text-right tabular-nums">{row.count}</td>
                  <td className="w-20 py-2 text-right tabular-nums text-muted-foreground">
                    {formatPercent(total ? row.count / total : 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Statistiques des demandes"
        description="Répartition des demandes actives (hors corbeille)."
      />
      <FilterBar fields={kindFields} values={{ kind }} onChange={setFilters} className="mb-0" />
      {stats.isPending && <Loading />}
      {stats.isError && <ErrorState message={errorMessage(stats.error)} />}
      {stats.data && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Table
            title={`Par statut (${stats.data.total} demande(s))`}
            rows={stats.data.byStatus}
            format={(value) => (kind ? statusLabel(meta.data, kind, value) : value)}
          />
          {!kind && (
            <Table
              title="Par type"
              rows={stats.data.byKind.map((row) => ({ value: row.kind, count: row.total }))}
              format={(value) => kindInfo(meta.data, value as SubmissionKind)?.label ?? value}
            />
          )}
          {Object.entries(stats.data.breakdowns).map(([field, rows]) => (
            <Table
              key={field}
              title={`Par ${fieldLabel(field).toLowerCase()}`}
              rows={rows}
              format={(value) => formatAnswer(meta.data, field, value)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
