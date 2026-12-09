import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { useState } from "react";
import { fn } from "storybook/test";

import { DataTable, type DataTableColumn } from "./data-table";

interface Person {
  id: string;
  name: string;
  email: string;
  age: number;
}

const PEOPLE: Person[] = [
  { id: "1", name: "Bob Diallo", email: "bob@example.com", age: 30 },
  { id: "2", name: "Alice Ndiaye", email: "alice@example.com", age: 25 },
  { id: "3", name: "Chloé Martin", email: "chloe@example.com", age: 40 },
  { id: "4", name: "David Sow", email: "david@example.com", age: 35 },
  { id: "5", name: "Éva Ba", email: "eva@example.com", age: 28 },
];

const COLUMNS: DataTableColumn<Person>[] = [
  {
    key: "name",
    header: "Nom",
    cell: (row) => <span className="font-medium">{row.name}</span>,
    sortValue: (row) => row.name,
  },
  { key: "email", header: "E-mail", cell: (row) => row.email, sortValue: (row) => row.email },
  { key: "age", header: "Âge", cell: (row) => row.age, sortValue: (row) => row.age },
];

const PAGE_SIZE = 3;

/** Reproduction contrôlée : la story garde sélection et page après chaque changement. */
function DataTableDemo({
  selectable = true,
  onSelectionChange,
}: {
  selectable?: boolean;
  onSelectionChange: (selectedIds: Set<string>) => void;
}) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(PEOPLE.length / PAGE_SIZE));

  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">
        {selectedIds.size} ligne(s) sélectionnée(s)
      </p>
      <DataTable<Person>
        columns={COLUMNS}
        data={PEOPLE}
        getRowId={(row) => row.id}
        caption="Personnes"
        selectable={selectable}
        selectedIds={selectedIds}
        onSelectionChange={(next) => {
          onSelectionChange(next);
          setSelectedIds(next);
        }}
        selectionLabel={(row) => `Sélectionner ${row.name}`}
        pageSize={PAGE_SIZE}
        pagination={{
          currentPage: Math.min(page, totalPages),
          totalPages,
          onPageChange: setPage,
        }}
      />
    </div>
  );
}

const meta = {
  title: "UI/Tableau de données",
  component: DataTableDemo,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  args: {
    selectable: true,
    onSelectionChange: fn(),
  },
} satisfies Meta<typeof DataTableDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

// Tri par colonne, sélection de lignes et pagination côté client.
export const Default: Story = {
  name: "Par défaut",
  render: (args) => <DataTableDemo {...args} />,
};

// Sans sélection : tri et pagination seulement.
export const WithoutSelection: Story = {
  name: "Sans sélection",
  args: {
    selectable: false,
  },
  render: (args) => <DataTableDemo {...args} />,
};
