import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DataTable, type DataTableColumn } from "@/components/shared/data-table";

interface Person {
  id: string;
  name: string;
  age: number;
}

const ROWS: Person[] = [
  { id: "1", name: "Bob", age: 30 },
  { id: "2", name: "Alice", age: 25 },
  { id: "3", name: "Chloé", age: 40 },
];

const COLUMNS: DataTableColumn<Person>[] = [
  {
    key: "name",
    header: "Nom",
    cell: (row) => <span className="font-medium">{row.name}</span>,
    sortValue: (row) => row.name,
  },
  { key: "age", header: "Âge", cell: (row) => row.age, sortValue: (row) => row.age },
  { key: "city", header: "Ville", cell: () => "Paris" },
];

function bodyNames() {
  return screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => row.textContent);
}

describe("DataTable", () => {
  it("affiche les lignes dans l'ordre fourni, avec un en-tête collant", () => {
    const { container } = render(
      <DataTable columns={COLUMNS} data={ROWS} getRowId={(row) => row.id} caption="Personnes" />,
    );

    expect(bodyNames()).toEqual(["Bob30Paris", "Alice25Paris", "Chloé40Paris"]);
    expect(container.querySelector("thead")).toHaveClass("sticky", "top-0");
    expect(screen.getByText("Personnes")).toBeInTheDocument();
  });

  it("trie par colonne au clic : croissant, décroissant, puis ordre d'origine", () => {
    render(<DataTable columns={COLUMNS} data={ROWS} getRowId={(row) => row.id} />);

    fireEvent.click(screen.getByRole("button", { name: /nom/i }));
    expect(bodyNames()).toEqual(["Alice25Paris", "Bob30Paris", "Chloé40Paris"]);
    expect(screen.getByRole("columnheader", { name: /nom/i })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );

    fireEvent.click(screen.getByRole("button", { name: /nom/i }));
    expect(bodyNames()).toEqual(["Chloé40Paris", "Bob30Paris", "Alice25Paris"]);

    fireEvent.click(screen.getByRole("button", { name: /nom/i }));
    expect(bodyNames()).toEqual(["Bob30Paris", "Alice25Paris", "Chloé40Paris"]);
  });

  it("trie numériquement une colonne dont les valeurs sont des nombres", () => {
    render(<DataTable columns={COLUMNS} data={ROWS} getRowId={(row) => row.id} />);

    fireEvent.click(screen.getByRole("button", { name: /âge/i }));

    expect(bodyNames()).toEqual(["Alice25Paris", "Bob30Paris", "Chloé40Paris"]);
  });

  it("n'offre pas de tri pour une colonne sans sortValue", () => {
    render(<DataTable columns={COLUMNS} data={ROWS} getRowId={(row) => row.id} />);

    expect(screen.queryByRole("button", { name: /ville/i })).not.toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /ville/i })).not.toHaveAttribute("aria-sort");
  });

  it("émet la sélection d'une ligne (mode contrôlé)", () => {
    const onSelectionChange = vi.fn();

    render(
      <DataTable
        columns={COLUMNS}
        data={ROWS}
        getRowId={(row) => row.id}
        selectable
        selectedIds={new Set(["1"])}
        onSelectionChange={onSelectionChange}
        selectionLabel={(row) => `Sélectionner ${row.name}`}
      />,
    );

    expect(screen.getByRole("checkbox", { name: "Sélectionner Bob" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Sélectionner Alice" })).not.toBeChecked();

    fireEvent.click(screen.getByRole("checkbox", { name: "Sélectionner Alice" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["1", "2"]));

    fireEvent.click(screen.getByRole("checkbox", { name: "Sélectionner Bob" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set());
  });

  it("sélectionne toutes les lignes affichées depuis l'en-tête", () => {
    const onSelectionChange = vi.fn();

    render(
      <DataTable
        columns={COLUMNS}
        data={ROWS}
        getRowId={(row) => row.id}
        selectable
        selectedIds={new Set()}
        onSelectionChange={onSelectionChange}
        selectionLabel={(row) => `Sélectionner ${row.name}`}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Tout sélectionner" }));
    expect(onSelectionChange).toHaveBeenCalledWith(new Set(["1", "2", "3"]));
  });

  it("gère sa sélection en interne quand elle n'est pas contrôlée", () => {
    render(
      <DataTable
        columns={COLUMNS}
        data={ROWS}
        getRowId={(row) => row.id}
        selectable
        selectionLabel={(row) => `Sélectionner ${row.name}`}
      />,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Sélectionner Bob" });
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  it("pagination côté client : trie toutes les lignes puis affiche la page", () => {
    render(
      <DataTable
        columns={COLUMNS}
        data={ROWS}
        getRowId={(row) => row.id}
        pageSize={2}
        pagination={{ currentPage: 1, totalPages: 2, onPageChange: vi.fn() }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /nom/i }));
    // Tri sur l'ensemble (Alice, Bob, Chloé), page 1 = Alice, Bob.
    expect(bodyNames()).toEqual(["Alice25Paris", "Bob30Paris"]);
    expect(screen.getByText("Page 1 sur 2")).toBeInTheDocument();
  });

  it("propage le changement de page de la pagination serveur", () => {
    const onPageChange = vi.fn();

    render(
      <DataTable
        columns={COLUMNS}
        data={ROWS}
        getRowId={(row) => row.id}
        pagination={{ currentPage: 1, totalPages: 3, onPageChange }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /suivant/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("affiche l'état vide quand il n'y a aucune ligne", () => {
    render(
      <DataTable
        columns={COLUMNS}
        data={[]}
        getRowId={(row: Person) => row.id}
        emptyState="Aucun résultat"
      />,
    );

    expect(screen.getByText("Aucun résultat")).toBeInTheDocument();
  });
});
