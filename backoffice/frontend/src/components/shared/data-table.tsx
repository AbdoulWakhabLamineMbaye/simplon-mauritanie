import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { Pagination } from "@/components/shared/pagination";
import { Checkbox } from "@/components/ui/checkbox";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

/** Colonne du tableau : une colonne est triable si `sortValue` est fourni. */
export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  sortValue?: ((row: T) => string | number) | undefined;
}

export interface DataTablePaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  data: readonly T[];
  getRowId: (row: T) => string;
  /** Libellé accessible du tableau. */
  caption?: string;
  /** Affiche la colonne de sélection (case à cocher par ligne + tout sélectionner). */
  selectable?: boolean;
  /** Sélection contrôlée ; absente = état interne au composant. */
  selectedIds?: ReadonlySet<string>;
  onSelectionChange?: ((selectedIds: Set<string>) => void) | undefined;
  /** Libellé de la case à cocher d'une ligne (« Sélectionner … »). */
  selectionLabel?: ((row: T) => string) | undefined;
  /**
   * Pagination affichée sous le tableau (composant `Pagination`).
   * Sans `pageSize`, `data` est déjà la page courante (pagination serveur).
   */
  pagination?: DataTablePaginationProps;
  /**
   * Nombre de lignes par page pour une pagination côté client : le tri est appliqué
   * à toutes les lignes, puis seule la page `pagination.currentPage` est affichée.
   * L'appelant calcule `pagination.totalPages` à partir de `data.length`.
   */
  pageSize?: number;
  /** Contenu affiché dans une ligne unique lorsque `data` est vide. */
  emptyState?: ReactNode;
  className?: string;
}

type SortDirection = "asc" | "desc";
interface SortState {
  key: string;
  direction: SortDirection;
}

function compareValues(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "fr", { numeric: true });
}

/**
 * Tableau de données commun : tri par colonne, en-tête collant, sélection de lignes
 * et pagination. Le tri est côté client (sur les lignes fournies) ; pour une liste
 * paginée côté serveur, ne pas fournir `sortValue` afin de ne pas trier une seule page.
 */
export function DataTable<T>({
  columns,
  data,
  getRowId,
  caption,
  selectable = false,
  selectedIds,
  onSelectionChange,
  selectionLabel,
  pagination,
  pageSize,
  emptyState,
  className,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState | null>(null);
  const [internalSelected, setInternalSelected] = useState<Set<string>>(new Set());

  const selected = useMemo(
    () => (selectedIds !== undefined ? new Set(selectedIds) : internalSelected),
    [internalSelected, selectedIds],
  );

  const sorted = useMemo(() => {
    if (!sort) return data;
    const column = columns.find((candidate) => candidate.key === sort.key);
    if (!column?.sortValue) return data;
    const factor = sort.direction === "asc" ? 1 : -1;
    return [...data].sort(
      (a, b) => compareValues(column.sortValue!(a), column.sortValue!(b)) * factor,
    );
  }, [columns, data, sort]);

  const displayed = useMemo(() => {
    if (!pageSize || !pagination) return sorted;
    const currentPage = Math.min(
      Math.max(1, pagination.currentPage),
      Math.max(1, pagination.totalPages),
    );
    const start = (currentPage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [pageSize, pagination, sorted]);

  const toggleSort = (key: string) =>
    setSort((current) => {
      if (!current || current.key !== key) return { key, direction: "asc" };
      if (current.direction === "asc") return { key, direction: "desc" };
      return null;
    });

  const applySelection = (next: Set<string>) => {
    if (selectedIds === undefined) setInternalSelected(next);
    onSelectionChange?.(next);
  };

  const toggleRow = (row: T) => {
    const id = getRowId(row);
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    applySelection(next);
  };

  const displayedIds = displayed.map(getRowId);
  const allDisplayedSelected =
    displayedIds.length > 0 && displayedIds.every((id) => selected.has(id));
  const someDisplayedSelected = displayedIds.some((id) => selected.has(id));

  const toggleAllDisplayed = () => {
    const next = new Set(selected);
    if (allDisplayedSelected) {
      displayedIds.forEach((id) => next.delete(id));
    } else {
      displayedIds.forEach((id) => next.add(id));
    }
    applySelection(next);
  };

  const columnCount = columns.length + (selectable ? 1 : 0);

  return (
    <div>
      <div className={cn("relative max-h-[70vh] overflow-auto", className)}>
        <table className="w-full caption-bottom text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <TableHeader className="sticky top-0 z-10 bg-background">
            <TableRow className="bg-background hover:bg-background">
              {selectable && (
                <TableHead className="w-10 bg-background">
                  <Checkbox
                    checked={
                      allDisplayedSelected ? true : someDisplayedSelected ? "indeterminate" : false
                    }
                    onCheckedChange={toggleAllDisplayed}
                    aria-label="Tout sélectionner"
                  />
                </TableHead>
              )}
              {columns.map((column) => {
                const sortable = column.sortValue !== undefined;
                const sortedByThis = sort?.key === column.key;
                return (
                  <TableHead
                    key={column.key}
                    className="bg-background"
                    aria-sort={
                      sortable
                        ? sortedByThis
                          ? sort.direction === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                        : undefined
                    }
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.key)}
                        className="inline-flex cursor-pointer items-center gap-1.5 font-medium hover:text-foreground"
                      >
                        {column.header}
                        {sortedByThis ? (
                          sort.direction === "asc" ? (
                            <ArrowUp className="size-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="size-3.5" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="size-3.5 opacity-60" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayed.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="py-8 text-center text-muted-foreground">
                  {emptyState ?? "Aucune donnée."}
                </TableCell>
              </TableRow>
            ) : (
              displayed.map((row) => {
                const id = getRowId(row);
                const isSelected = selected.has(id);
                return (
                  <TableRow key={id} data-state={selectable && isSelected ? "selected" : undefined}>
                    {selectable && (
                      <TableCell>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleRow(row)}
                          aria-label={selectionLabel?.(row) ?? "Sélectionner la ligne"}
                        />
                      </TableCell>
                    )}
                    {columns.map((column) => (
                      <TableCell key={column.key}>{column.cell(row)}</TableCell>
                    ))}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </table>
      </div>
      {pagination && <Pagination {...pagination} />}
    </div>
  );
}
