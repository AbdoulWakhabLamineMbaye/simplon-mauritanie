import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, ExternalLink, Plus, Save, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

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
import type { ContentItem, PublicationStatus } from "@/lib/api/types";
import { CREATE_DEFAULTS, optionLabel, type CollectionDefinition } from "@/lib/collections";
import { emptyValues, toApiValues, toFormValues, type FormValues } from "@/lib/fields";
import { formatDate, formatDateTime, SITE_URL } from "@/lib/format";
import { displayName, useCan } from "@/lib/session";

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
export function CollectionList({ collection }: { collection: CollectionDefinition }) {
  const items = useQuery({
    queryKey: ["content", collection.key],
    queryFn: () => contentApi.list(collection.path, collection.many),
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | PublicationStatus>("all");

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
              <Plus className="size-4" /> Ajouter {collection.article} {collection.singular}
            </Link>
          </Button>
        }
      />
      <Panel>
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative min-w-60 flex-1">
            <Search
              className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher…"
              className="pl-9"
              aria-label="Rechercher"
            />
          </div>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as typeof status)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            aria-label="Filtrer par statut"
          >
            <option value="all">Tous les statuts</option>
            <option value="published">Publiés</option>
            <option value="draft">Brouillons</option>
          </select>
        </div>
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
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Titre</th>
                  {collection.columns.map((column) => (
                    <th key={column.field} className="py-2 pr-4 font-medium">
                      {column.label}
                    </th>
                  ))}
                  <th className="py-2 pr-4 font-medium">Statut</th>
                  <th className="py-2 font-medium">Modifié</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-border last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3 pr-4 font-semibold">
                      <Link
                        to="/contenus/$collection/$id"
                        params={{ collection: collection.key, id: item.id }}
                        className="hover:underline"
                      >
                        {String(item[collection.titleField] ?? "Sans titre")}
                      </Link>
                    </td>
                    {collection.columns.map((column) => (
                      <td key={column.field} className="py-3 pr-4">
                        {cellValue(collection, column, item)}
                      </td>
                    ))}
                    <td className="py-3 pr-4">
                      <PublicationBadge status={item.status} />
                    </td>
                    <td className="py-3 text-muted-foreground">{formatDate(item.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
