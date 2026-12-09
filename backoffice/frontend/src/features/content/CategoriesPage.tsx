import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { FilterBar, type FilterField } from "@/components/shared/filter-bar";
import {
  ConfirmButton,
  EmptyState,
  ErrorState,
  Loading,
  PageHeader,
  Panel,
} from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage } from "@/lib/api/client";
import { categoriesApi } from "@/lib/api/endpoints";
import type { TrainingCategory } from "@/lib/api/types";
import { useFilterNavigation } from "@/lib/filters";
import { queryKeys } from "@/lib/query-keys";
import { useCan } from "@/lib/session";

function CategoryRow({ category, canDelete }: { category: TrainingCategory; canDelete: boolean }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(category.name);
  const [description, setDescription] = useState(category.description);
  const [order, setOrder] = useState(category.displayOrder);
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all() }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.references.list("trainingCategories"),
      }),
    ]);

  const save = useMutation({
    mutationFn: () => categoriesApi.update(category.id, { name, description, displayOrder: order }),
    onSuccess: () => {
      toast.success("Catégorie enregistrée.");
      void refresh();
    },
    onError: (cause) => toast.error(errorMessage(cause)),
  });

  return (
    <li className="grid gap-3 py-3 md:grid-cols-[1fr_2fr_6rem_auto] md:items-center">
      <Input value={name} onChange={(event) => setName(event.target.value)} aria-label="Nom" />
      <Input
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        aria-label="Description"
        placeholder="Description"
      />
      <Input
        type="number"
        min={0}
        value={order}
        onChange={(event) => setOrder(Number(event.target.value))}
        aria-label="Ordre"
      />
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => save.mutate()} disabled={save.isPending}>
          <Save className="size-4" /> Enregistrer
        </Button>
        {canDelete && (
          <ConfirmButton
            title={`Supprimer « ${category.name} » ?`}
            description="Une catégorie encore utilisée par des formations ne peut pas être supprimée."
            onConfirm={async () => {
              try {
                await categoriesApi.delete(category.id);
                toast.success("Catégorie supprimée.");
                await refresh();
              } catch (cause) {
                toast.error(errorMessage(cause));
              }
            }}
            size="icon"
          >
            <Trash2 className="size-4" />
          </ConfirmButton>
        )}
      </div>
    </li>
  );
}

export interface CategoriesSearch {
  search?: string | undefined;
}

/** Catégories de formations : filtres de la page « Formations ». */
export function CategoriesPage({ filters }: { filters: CategoriesSearch }) {
  const queryClient = useQueryClient();
  const canDelete = useCan("content.delete");
  const categories = useQuery({
    queryKey: queryKeys.categories.all(),
    queryFn: categoriesApi.list,
  });
  const [name, setName] = useState("");
  const search = (filters.search ?? "").trim().toLowerCase();
  const setFilters = useFilterNavigation("/categories", filters);
  const visible = (categories.data ?? []).filter((category) =>
    `${category.name} ${category.description}`.toLowerCase().includes(search),
  );
  const fields: FilterField<CategoriesSearch>[] = [
    { type: "search", key: "search", label: "Rechercher", placeholder: "Nom ou description…" },
  ];

  const create = useMutation({
    mutationFn: () =>
      categoriesApi.create({
        name,
        description: "",
        displayOrder: (categories.data?.length ?? 0) + 1,
      }),
    onSuccess: () => {
      setName("");
      toast.success("Catégorie ajoutée.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all() });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.references.list("trainingCategories"),
      });
    },
    onError: (cause) => toast.error(errorMessage(cause)),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Catégories de formations"
        description="Elles servent de filtres sur la page Formations du site."
      />
      <Panel title="Ajouter une catégorie">
        <form
          className="flex flex-wrap gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim()) create.mutate();
          }}
        >
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nom de la catégorie"
            className="max-w-sm"
            aria-label="Nom de la catégorie"
          />
          <Button type="submit" disabled={create.isPending}>
            <Plus className="size-4" /> Ajouter
          </Button>
        </form>
      </Panel>
      <Panel title="Catégories">
        <FilterBar fields={fields} values={{ search: filters.search }} onChange={setFilters} />
        {categories.isPending && <Loading />}
        {categories.isError && <ErrorState message={errorMessage(categories.error)} />}
        {categories.data?.length === 0 && <EmptyState title="Aucune catégorie" />}
        {categories.data && categories.data.length > 0 && visible.length === 0 && (
          <EmptyState title="Aucun résultat" />
        )}
        <ul className="divide-y divide-border">
          {visible.map((category) => (
            <CategoryRow key={category.id} category={category} canDelete={canDelete} />
          ))}
        </ul>
      </Panel>
    </div>
  );
}
