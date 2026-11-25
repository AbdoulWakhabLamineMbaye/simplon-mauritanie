import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, ExternalLink, Plus, Save, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Pagination } from "@/components/shared/pagination";
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "@/components/ui/table";

import { FieldsForm } from "@/components/forms/FieldsForm";
import {
  ConfirmButton,
  EmptyState,
  ErrorState,
  Loading,
  PageHeader,
  Panel,
  PublicationBadge,
} from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { errorMessage } from "@/lib/api/client";
import { contentApi } from "@/lib/api/endpoints";
import { Breadcrumb } from "@/components/shared/breadcrumb";

import type { ContentItem, PublicationStatus } from "@/lib/api/types";
import { CREATE_DEFAULTS, optionLabel, type CollectionDefinition } from "@/lib/collections";
import { emptyValues, toApiValues, toFormValues, type FormValues } from "@/lib/fields";
import { formatDate, formatDateTime, SITE_URL } from "@/lib/format";
import { displayName, useCan } from "@/lib/session";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

/** Liste d'une collection : recherche, statut, accès à l'édition. Identique pour toutes les collections. */

export function CollectionList({
  collection,
}: {
  collection: CollectionDefinition;
}) {
  const items = useQuery({
    queryKey: ["content", collection.key],
    queryFn: () => contentApi.list(collection.path, collection.many),
  });

  // États des filtres
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | PublicationStatus>("all");

  // État de pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Filtrage des données
  const visible = useMemo(
    () =>
      (items.data ?? []).filter(
        (item) =>
          (status === "all" || item.status === status) &&
          String(item[collection.titleField] ?? "")
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      ),
    [items.data, search, status, collection.titleField],
  );

  // Calcul du nombre total de pages
  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));

  // Récupération des éléments de la page actuelle
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;

    return visible.slice(startIndex, startIndex + pageSize);
  }, [visible, currentPage]);

  // Revenir à une page valide si les résultats diminuent
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  return (
    <div className="space-y-6">
    <Breadcrumb
  items={[
    { label: collection.label },
  ]}
/>
      <PageHeader
        title={collection.label}
        description={collection.description}
        actions={
          <Button
            asChild
            className="bg-brand-accent text-white hover:bg-brand-accent/90"
          >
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
        {/* Barre de recherche et filtre */}
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative min-w-60 flex-1">
            <Search
              className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />

            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Rechercher…"
              className="pl-9"
              aria-label="Rechercher"
            />
          </div>

          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value as typeof status);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger
              className="h-10 w-[180px]"
              aria-label="Filtrer par statut"
            >
              <SelectValue placeholder="Tous les statuts" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="published">Publiés</SelectItem>
              <SelectItem value="draft">Brouillons</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Chargement */}
        {items.isPending && <Loading />}

        {/* Erreur */}
        {items.isError && (
          <ErrorState
            message={errorMessage(items.error)}
            onRetry={() => void items.refetch()}
          />
        )}

        {/* Aucun résultat */}
        {items.data && visible.length === 0 && (
          <EmptyState
            title={
              items.data.length === 0
                ? "Rien pour le moment"
                : "Aucun résultat"
            }
            description={collection.description}
          />
        )}

        {/* Tableau */}
        {visible.length > 0 && (
          <>
            <Table>
              <TableHeader>
                <TableRow className="text-muted-foreground">
                  <TableHead>Titre</TableHead>

                  {collection.columns.map((column) => (
                    <TableHead key={column.field}>
                      {column.label}
                    </TableHead>
                  ))}

                  <TableHead>Statut</TableHead>
                  <TableHead>Modifié</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold">
                      <Link
                        to="/contenus/$collection/$id"
                        params={{
                          collection: collection.key,
                          id: item.id,
                        }}
                        className="hover:underline"
                      >
                        {String(
                          item[collection.titleField] ?? "Sans titre",
                        )}
                      </Link>
                    </TableCell>

                    {collection.columns.map((column) => (
                      <TableCell key={column.field}>
                        {cellValue(collection, column, item)}
                      </TableCell>
                    ))}

                    <TableCell>
                      <PublicationBadge status={item.status} />
                    </TableCell>

                    <TableCell className="text-muted-foreground">
                      {formatDate(item.updatedAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination mutualisée */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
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
    queryKey: ["content", collection.key, itemId],
    queryFn: () => contentApi.get(collection.path, collection.one, itemId),
    enabled: !creating,
  });
  const [values, setValues] = useState<FormValues>(() => ({
    ...emptyValues(collection.fields),
    ...CREATE_DEFAULTS[collection.key],
  }));
  const [status, setStatus] = useState<PublicationStatus>("draft");

  useEffect(() => {
    if (!existing.data) return;
    setValues(toFormValues(collection.fields, existing.data));
    setStatus(existing.data.status);
  }, [existing.data, collection.fields]);

  const save = useMutation({
    mutationFn: () => {
      const body = { ...toApiValues(collection.fields, values), status };
      return creating
        ? contentApi.create(collection.path, collection.one, body)
        : contentApi.update(collection.path, collection.one, itemId, body);
    },
    onSuccess: async (item) => {
      toast.success(
        status === "published" ? "Enregistré et publié sur le site." : "Brouillon enregistré.",
      );
      await queryClient.invalidateQueries({ queryKey: ["content", collection.key] });
      if (creating)
        await navigate({
          to: "/contenus/$collection/$id",
          params: { collection: collection.key, id: item.id },
        });
    },
    onError: (cause) => toast.error(errorMessage(cause)),
  });

  const remove = async () => {
    try {
      await contentApi.delete(collection.path, itemId);
      toast.success("Supprimé.");
      await queryClient.invalidateQueries({ queryKey: ["content", collection.key] });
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

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate();
      }}
    >
      <Link
        to="/contenus/$collection"
        params={{ collection: collection.key }}
        className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {collection.label}
      </Link>
      <PageHeader
        title={
          creating
            ? `Nouveau : ${collection.singular}`
            : String(item?.[collection.titleField] ?? collection.singular)
        }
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
              className="bg-brand-accent text-white hover:bg-brand-accent/90"
            >
              <Save className="size-4" /> Enregistrer
            </Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Panel>
          <FieldsForm fields={collection.fields} values={values} onChange={setValues} />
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
