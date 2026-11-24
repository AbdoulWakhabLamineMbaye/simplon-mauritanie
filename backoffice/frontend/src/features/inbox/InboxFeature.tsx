import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Download,
  FileText,
  Mail,
  Phone,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  Badge,
  ConfirmButton,
  EmptyState,
  ErrorState,
  Loading,
  PageHeader,
  Panel,
} from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { downloadFile, errorMessage } from "@/lib/api/client";
import { submissionsApi, type SubmissionFilters } from "@/lib/api/endpoints";
import type { Submission, SubmissionKind, SubmissionsMeta } from "@/lib/api/types";
import { formatBytes, formatDateTime, formatPercent, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

const metaQuery = {
  queryKey: ["submissions-meta"],
  queryFn: submissionsApi.meta,
  staleTime: Infinity,
};

function useMeta() {
  return useQuery(metaQuery);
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
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const meta = useMeta();
  const [search, setSearch] = useState(filters.search ?? "");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const list = useQuery({
    queryKey: ["submissions", filters],
    queryFn: () => submissionsApi.list(filters),
    placeholderData: keepPreviousData,
  });

  const setFilters = (changes: Partial<InboxSearch>) =>
    void navigate({ to: "/demandes", search: { ...filters, page: undefined, ...changes } });

  useEffect(() => setSelected(new Set()), [filters]);

  const trash = useMutation({
    mutationFn: () => submissionsApi.trash([...selected]),
    onSuccess: ({ trashed }) => {
      toast.success(`${trashed} demande(s) mise(s) à la corbeille.`);
      void queryClient.invalidateQueries({ queryKey: ["submissions"] });
    },
    onError: (cause) => toast.error(errorMessage(cause)),
  });

  const kind = filters.kind;
  const statuses = kind ? (kindInfo(meta.data, kind)?.statuses ?? []) : [];
  const pageCount = list.data ? Math.max(1, Math.ceil(list.data.total / list.data.pageSize)) : 1;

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
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <form
            className="relative min-w-60 flex-1"
            onSubmit={(event) => {
              event.preventDefault();
              setFilters({ search: search || undefined });
            }}
          >
            <Search
              className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nom, e-mail, téléphone, objet…"
              className="pl-9"
              aria-label="Rechercher"
            />
          </form>
          {statuses.length > 0 && (
            <select
              value={filters.status ?? ""}
              onChange={(event) => setFilters({ status: event.target.value || undefined })}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              aria-label="Statut"
            >
              <option value="">Tous les statuts</option>
              {statuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.unread)}
              onChange={(event) => setFilters({ unread: event.target.checked || undefined })}
            />
            Non lues
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(filters.trashed)}
              onChange={(event) => setFilters({ trashed: event.target.checked || undefined })}
            />
            Corbeille
          </label>
          {selected.size > 0 && !filters.trashed && (
            <ConfirmButton
              title={`Mettre ${selected.size} demande(s) à la corbeille ?`}
              description="Elles restent restaurables depuis la corbeille."
              confirmLabel="Mettre à la corbeille"
              onConfirm={() => trash.mutateAsync()}
            >
              <Trash2 className="size-4" /> Corbeille ({selected.size})
            </ConfirmButton>
          )}
        </div>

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
          <ul className="divide-y divide-border">
            {list.data.items.map((submission) => (
              <li key={submission.id} className="flex items-center gap-3 py-3">
                {!filters.trashed && (
                  <input
                    type="checkbox"
                    aria-label={`Sélectionner la demande de ${submission.fullName}`}
                    checked={selected.has(submission.id)}
                    onChange={(event) => {
                      const next = new Set(selected);
                      if (event.target.checked) next.add(submission.id);
                      else next.delete(submission.id);
                      setSelected(next);
                    }}
                  />
                )}
                <Link
                  to="/demandes/$id"
                  params={{ id: submission.id }}
                  className="flex min-w-0 flex-1 items-center justify-between gap-4 rounded-lg px-2 py-1 hover:bg-muted/60"
                >
                  <span className="min-w-0">
                    <span
                      className={cn("flex items-center gap-2", !submission.readAt && "font-bold")}
                    >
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
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="flex gap-1">
                      {!kind && (
                        <Badge>
                          {kindInfo(meta.data, submission.kind)?.label ?? submission.kind}
                        </Badge>
                      )}
                      <Badge tone={submission.status === "new" ? "accent" : "neutral"}>
                        {statusLabel(meta.data, submission.kind, submission.status)}
                      </Badge>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatRelative(submission.createdAt)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {list.data && pageCount > 1 && (
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {list.data.total} demande(s) · page {list.data.page} / {pageCount}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={list.data.page <= 1}
                onClick={() => setFilters({ page: list.data.page - 1 })}
              >
                Précédente
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={list.data.page >= pageCount}
                onClick={() => setFilters({ page: list.data.page + 1 })}
              >
                Suivante
              </Button>
            </div>
          </div>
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
  const detail = useQuery({ queryKey: ["submission", id], queryFn: () => submissionsApi.get(id) });
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!detail.data) return;
    setStatus(detail.data.status);
    setNotes(detail.data.notes);
    // L'ouverture marque la demande comme lue : listes et compteurs sont rafraîchis.
    void queryClient.invalidateQueries({ queryKey: ["submissions"] });
    void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }, [detail.data, queryClient]);

  const refresh = (submission?: Submission) => {
    if (submission) queryClient.setQueryData(["submission", id], submission);
    void queryClient.invalidateQueries({ queryKey: ["submissions"] });
  };

  const save = useMutation({
    mutationFn: () => submissionsApi.update(id, { status, notes }),
    onSuccess: (submission) => {
      toast.success("Demande mise à jour.");
      refresh(submission);
    },
    onError: (cause) => toast.error(errorMessage(cause)),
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
      <Link
        to="/demandes"
        className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Boîte de réception
      </Link>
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
              <label className="block space-y-2 text-sm font-semibold">
                Statut
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 font-normal"
                >
                  {info?.statuses.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-2 text-sm font-semibold">
                Notes internes
                <Textarea
                  rows={6}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Visibles uniquement par l’équipe."
                  className="font-normal"
                />
              </label>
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

/** Statistiques des demandes : par statut et selon les regroupements propres à chaque formulaire. */
export function InboxStatsPage() {
  const meta = useMeta();
  const [kind, setKind] = useState<SubmissionKind | undefined>(undefined);
  const stats = useQuery({
    queryKey: ["submission-stats", kind],
    queryFn: () => submissionsApi.stats(kind),
  });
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
      <select
        value={kind ?? ""}
        onChange={(event) =>
          setKind((event.target.value || undefined) as SubmissionKind | undefined)
        }
        className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        aria-label="Type de demande"
      >
        <option value="">Tous les types</option>
        {meta.data?.kinds.map((item) => (
          <option key={item.kind} value={item.kind}>
            {item.label}
          </option>
        ))}
      </select>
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
