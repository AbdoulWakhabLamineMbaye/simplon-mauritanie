import { FieldsForm } from "@/components/forms/FieldsForm";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, linkOptions, useNavigate } from "@tanstack/react-router";
import { Check, ExternalLink, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";

import { Breadcrumb } from "@/components/shared/breadcrumb";
import { UnsavedChangesGuard } from "@/components/shared/UnsavedChangesGuard";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FilterBar, type FilterField } from "@/components/shared/filter-bar";
import {
  ConfirmButton,
  EmptyState,
  ErrorState,
  Loading,
  PageHeader,
  Panel,
  PublicationBadge,
} from "@/components/shared/ui-kit";
import { useFieldErrors } from "@/lib/api/use-field-errors";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { errorMessage } from "@/lib/api/client";
import { contentApi } from "@/lib/api/endpoints";

import type { ContentItem, PublicationStatus } from "@/lib/api/types";
import { PUBLICATION_STATUSES, PUBLICATION_STATUS_LABELS } from "@/lib/api/types";
import { CREATE_DEFAULTS, optionLabel, type CollectionDefinition } from "@/lib/collections";
import {
  emptyValues,
  formStateSnapshot,
  toApiValues,
  toFormValues,
  validateFields,
  type FormValues,
} from "@/lib/fields";
import { useFilterNavigation } from "@/lib/filters";
import { formatDate, formatDateTime, SITE_URL } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import { contentDetailQuery, contentListQuery } from "@/lib/queries";
import { displayName, useCan } from "@/lib/session";
import { useSaveShortcut } from "@/lib/use-save-shortcut";

function cellValue(
  collection: CollectionDefinition,
  column: CollectionDefinition["columns"][number],
  item: ContentItem,
) {
  const value = item[column.field];
  switch (column.format) {
    case "date":
      return formatDate(value as string | null);
    case "datetime":
      return formatDateTime(value as string | null);
    case "boolean":
      return value ? (
        <Check className="size-4 text-success" aria-label="Oui" />
      ) : (
        <span className="text-muted-foreground">—</span>
      );
    case "option":
      return optionLabel(collection, column.field, value);
    default:
      return value ? String(value) : <span className="text-muted-foreground">—</span>;
  }
}

export interface CollectionSearch {
  search?: string | undefined;
  status?: PublicationStatus | undefined;
  page?: number | undefined;
}

const PAGE_SIZE = 10;

/** Liste d'une collection : recherche, statut, accès à l'édition. Identique pour toutes les collections. */
export function CollectionList({
  collection,
  filters,
}: {
  collection: CollectionDefinition;
  filters: CollectionSearch;
}) {
  const items = useQuery(contentListQuery(collection));

  const search = filters.search ?? "";
  const status = filters.status;
  const page = filters.page ?? 1;
  const setFilters = useFilterNavigation("/contenus/$collection", filters, {
    collection: collection.key,
  });

  const visible = useMemo(
    () =>
      (items.data ?? []).filter(
        (item) =>
          (status === undefined || item.status === status) &&
          String(item[collection.titleField] ?? "")
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      ),
    [items.data, search, status, collection.titleField],
  );

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const columns: DataTableColumn<ContentItem>[] = [
    {
      key: "title",
      header: "Titre",
      cell: (item) => {
        const title = String(item[collection.titleField] ?? "Sans titre");
        return (
          <Link
            to="/contenus/$collection/$id"
            params={{ collection: collection.key, id: item.id }}
            className="line-clamp-2 max-w-[40ch] font-semibold hover:underline"
            title={title}
          >
            {title}
          </Link>
        );
      },
      sortValue: (item) => String(item[collection.titleField] ?? ""),
    },
    ...collection.columns.map((column) => ({
      key: column.field,
      header: column.label,
      cell: (item: ContentItem) => cellValue(collection, column, item),
      sortValue: (item: ContentItem) => {
        const value = item[column.field];
        // Une colonne « option » affiche un libellé : on trie sur ce libellé, pas sur la valeur enregistrée.
        if (column.format === "option") return optionLabel(collection, column.field, value);
        if (typeof value === "number") return value;
        if (typeof value === "boolean") return value ? 1 : 0;
        return String(value ?? "");
      },
    })),
    {
      key: "status",
      header: "Statut",
      cell: (item) => <PublicationBadge status={item.status} />,
      sortValue: (item) => item.status,
    },
    {
      key: "updatedAt",
      header: "Modifié",
      cell: (item) => <span className="text-muted-foreground">{formatDate(item.updatedAt)}</span>,
      sortValue: (item) => item.updatedAt ?? "",
    },
  ];

  const fields: FilterField<CollectionSearch>[] = [
    { type: "search", key: "search", label: "Rechercher", placeholder: "Rechercher…" },
    {
      type: "select",
      key: "status",
      label: "Filtrer par statut",
      allLabel: "Tous les statuts",
      options: PUBLICATION_STATUSES.map((value) => ({
        value,
        label: PUBLICATION_STATUS_LABELS[value],
      })),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={collection.label}
        description={collection.description}
        actions={
          <Button asChild className="bg-brand-accent text-white hover:bg-brand-accent/90">
            <Link
              to="/contenus/$collection/$id"
              params={{ collection: collection.key, id: "nouveau" }}
            >
              <Plus className="size-4" />
              Ajouter {collection.article} {collection.singular}
            </Link>
          </Button>
        }
      />

      <Panel>
        <FilterBar
          fields={fields}
          values={{ search: filters.search, status: filters.status }}
          onChange={setFilters}
        />

        {items.isPending && <Loading />}

        {items.isError && (
          <ErrorState message={errorMessage(items.error)} onRetry={() => void items.refetch()} />
        )}

        {items.data && visible.length === 0 && (
          <EmptyState
            title={items.data.length === 0 ? "Rien pour le moment" : "Aucun résultat"}
            description={collection.description}
          />
        )}

        {visible.length > 0 && (
          <DataTable<ContentItem>
            columns={columns}
            data={visible}
            getRowId={(item) => item.id}
            caption={collection.label}
            pageSize={PAGE_SIZE}
            pagination={{
              currentPage,
              totalPages,
              onPageChange: (next) => setFilters({ page: next }),
            }}
          />
        )}
      </Panel>
    </div>
  );
}

/** Création (`id` = « nouveau ») ou modification d'un élément d'une collection. */
export function CollectionEditor({
  collection,
  itemId,
}: {
  collection: CollectionDefinition;
  itemId: string;
}) {
  const creating = itemId === "nouveau";
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const canDelete = useCan(collection.deletePermission);
  const existing = useQuery({
    ...contentDetailQuery(collection, itemId),
    enabled: !creating,
  });
  const [values, setValues] = useState<FormValues>(() => ({
    ...emptyValues(collection.fields),
    ...CREATE_DEFAULTS[collection.key],
  }));
  const [status, setStatus] = useState<PublicationStatus>("draft");
  // Empreinte de l'état chargé (ou des valeurs par défaut à la création, puis enregistré) :
  // toute différence signale une saisie non enregistrée.
  const [savedSnapshot, setSavedSnapshot] = useState(() => formStateSnapshot(values, status));
  const contentErrors = useFieldErrors();

  const updateValues = (next: FormValues) => {
    contentErrors.clear(...Object.keys(next).filter((key) => next[key] !== values[key]));
    setValues(next);
  };

  useEffect(() => {
    if (!existing.data) return;
    const nextValues = toFormValues(collection.fields, existing.data);
    const nextStatus = existing.data.status;
    setValues(nextValues);
    setStatus(nextStatus);
    setSavedSnapshot(formStateSnapshot(nextValues, nextStatus));
  }, [existing.data, collection.fields]);

  const save = useMutation({
    mutationFn: ({
      values: nextValues,
      status: nextStatus,
    }: {
      values: FormValues;
      status: PublicationStatus;
    }) => {
      const body = { ...toApiValues(collection.fields, nextValues), status: nextStatus };
      return creating
        ? contentApi.create(collection.path, collection.one, body)
        : contentApi.update(collection.path, collection.one, itemId, body);
    },
    onMutate: async ({ status: nextStatus }) => {
      contentErrors.reset();
      const queryKey = contentListQuery(collection).queryKey;
      await queryClient.cancelQueries({ queryKey });
      const previousItems = queryClient.getQueryData<ContentItem[]>(queryKey);
      if (previousItems && !creating) {
        queryClient.setQueryData<ContentItem[]>(
          queryKey,
          previousItems.map((item) =>
            item.id === itemId ? { ...item, status: nextStatus } : item,
          ),
        );
      }
      return { previousItems };
    },
    onSuccess: async (item, { values: savedValues, status: savedStatus }) => {
      const snapshot = formStateSnapshot(savedValues, savedStatus);
      // À la création, la navigation qui suit doit passer : rendre la nouvelle empreinte avant de naviguer.
      if (creating) flushSync(() => setSavedSnapshot(snapshot));
      else setSavedSnapshot(snapshot);
      toast.success(
        savedStatus === "published" ? "Enregistré et publié sur le site." : "Brouillon enregistré.",
      );
      await queryClient.invalidateQueries({ queryKey: queryKeys.content.all(collection.key) });
      await queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.current() });
      // Une collection peut alimenter une liste déroulante (ex. formations -> sessions).
      await queryClient.invalidateQueries({ queryKey: queryKeys.references.all() });
      if (creating)
        await navigate({
          to: "/contenus/$collection/$id",
          params: { collection: collection.key, id: item.id },
        });
    },
    onError: (cause, _variables, context) => {
      if (context?.previousItems) {
        queryClient.setQueryData(contentListQuery(collection).queryKey, context.previousItems);
      }
      contentErrors.fromError(cause);
      toast.error(errorMessage(cause));
    },
  });

  // Même sauvegarde pour le bouton et pour Ctrl+S, avec les mêmes gardes et validations.
  // Avant le chargement de l'élément existant, Ctrl+S ne crée rien par erreur.
  const submit = () => {
    if (save.isPending || (!creating && !existing.data)) return;
    const errors = validateFields(collection.fields, values);
    contentErrors.replace(errors);
    if (Object.keys(errors).length > 0) {
      toast.error("Corrigez les champs signalés avant d’enregistrer.");
      return;
    }
    save.mutate({ values, status });
  };
  useSaveShortcut(submit);

  const isDirty = formStateSnapshot(values, status) !== savedSnapshot;

  const remove = async () => {
    try {
      await contentApi.delete(collection.path, itemId);
      toast.success("Supprimé.");
      await queryClient.invalidateQueries({ queryKey: queryKeys.content.all(collection.key) });
      await queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.current() });
      // Une collection peut alimenter une liste déroulante (ex. formations -> sessions).
      await queryClient.invalidateQueries({ queryKey: queryKeys.references.all() });
      // L'élément est supprimé : les modifications en cours n'ont plus rien à protéger.
      flushSync(() => setSavedSnapshot(formStateSnapshot(values, status)));
      await navigate({ to: "/contenus/$collection", params: { collection: collection.key } });
    } catch (cause) {
      toast.error(errorMessage(cause));
    }
  };

  if (!creating && existing.isPending) return <Loading />;
  if (!creating && existing.isError)
    return (
      <ErrorState message={errorMessage(existing.error)} onRetry={() => void existing.refetch()} />
    );

  const item = existing.data;
  const title = creating
    ? `Nouveau : ${collection.singular}`
    : String(item?.[collection.titleField] ?? collection.singular);

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <UnsavedChangesGuard enabled={isDirty} />
      <Breadcrumb
        items={[
          {
            label: collection.label,
            link: linkOptions({
              to: "/contenus/$collection",
              params: { collection: collection.key },
            }),
          },
          {
            label: creating ? title : `Modifier « ${title} »`,
          },
        ]}
      />
      <PageHeader
        title={title}
        actions={
          <>
            {item && collection.sitePath && item.status === "published" && SITE_URL && (
              <Button variant="outline" asChild>
                <a
                  href={`${SITE_URL}${collection.sitePath(item)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="size-4" /> Voir sur le site
                </a>
              </Button>
            )}
            {!creating && canDelete && (
              <ConfirmButton
                title={`Supprimer ${collection.article} ${collection.singular} ?`}
                description="La suppression est définitive. Pour simplement retirer l’élément du site, repassez-le en brouillon."
                onConfirm={remove}
                size="default"
              >
                <Trash2 className="size-4" /> Supprimer
              </ConfirmButton>
            )}
            <Button
              type="submit"
              disabled={save.isPending}
              aria-keyshortcuts="Control+S"
              className="bg-brand-accent text-white hover:bg-brand-accent/90"
            >
              <Save className="size-4" /> Enregistrer
            </Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Panel>
          <FieldsForm
            fields={collection.fields}
            values={values}
            errors={contentErrors.errors}
            onChange={updateValues}
          />
        </Panel>
        <aside className="space-y-4">
          <Panel title="Publication">
            <label className="flex items-center justify-between gap-4">
              <span className="font-semibold">Publié sur le site</span>
              <Switch
                checked={status === "published"}
                onCheckedChange={(checked) => setStatus(checked ? "published" : "draft")}
              />
            </label>
            <p className="mt-2 text-sm text-muted-foreground">
              Un brouillon n’est visible que dans le back-office.
            </p>
          </Panel>
          {item && (
            <Panel title="Informations">
              <dl className="space-y-2 text-sm">
                {item.slug && (
                  <div>
                    <dt className="text-muted-foreground">Adresse</dt>
                    <dd className="break-all font-mono text-xs">{item.slug}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-muted-foreground">Créé</dt>
                  <dd>
                    {formatDateTime(item.createdAt)}
                    {item.createdBy && ` par ${displayName(item.createdBy)}`}
                  </dd>
                </div>
                {item.publishedAt && (
                  <div>
                    <dt className="text-muted-foreground">Publié</dt>
                    <dd>
                      {formatDateTime(item.publishedAt)}
                      {item.publishedBy && ` par ${displayName(item.publishedBy)}`}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-muted-foreground">Dernière modification</dt>
                  <dd>{formatDateTime(item.updatedAt)}</dd>
                </div>
              </dl>
            </Panel>
          )}
        </aside>
      </div>
    </form>
  );
}
