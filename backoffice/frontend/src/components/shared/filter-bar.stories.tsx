import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { useState } from "react";
import { fn } from "storybook/test";

import { FilterBar, type FilterField, type FilterOption } from "./filter-bar";

type DemoFilters = {
  search?: string;
  status?: string;
  unread?: boolean;
};

const STATUSES: FilterOption[] = [
  { value: "new", label: "Nouvelle" },
  { value: "processed", label: "Traitée" },
  { value: "archived", label: "Archivée" },
];

const FIELDS: FilterField<DemoFilters>[] = [
  {
    type: "search",
    key: "search",
    label: "Rechercher",
    placeholder: "Nom, e-mail, téléphone…",
  },
  {
    type: "select",
    key: "status",
    label: "Statut",
    allLabel: "Tous les statuts",
    options: STATUSES,
  },
  { type: "checkbox", key: "unread", label: "Non lues" },
];

/** Reproduction contrôlée : la story garde la valeur des filtres après chaque changement. */
function FilterBarDemo({
  values: initialValues = {},
  onChange,
  ...props
}: Omit<React.ComponentProps<typeof FilterBar<DemoFilters>>, "values" | "onChange"> & {
  values?: Partial<DemoFilters>;
  onChange: (patch: Partial<DemoFilters>, options?: { replace?: boolean }) => void;
}) {
  const [values, setValues] = useState<Partial<DemoFilters>>(initialValues);

  return (
    <FilterBar<DemoFilters>
      {...props}
      values={values}
      onChange={(patch, options) => {
        onChange(patch, options);
        setValues((current) => ({ ...current, ...patch }));
      }}
    />
  );
}

const meta = {
  title: "UI/Barre de filtres",
  component: FilterBarDemo,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  args: {
    fields: FIELDS,
    values: {},
    onChange: fn(),
  },
} satisfies Meta<typeof FilterBarDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

// Barre complète, avec recherche, liste de choix et case à cocher.
export const Default: Story = {
  name: "Par défaut",
  render: (args) => <FilterBarDemo {...args} />,
};

// Filtres déjà renseignés : le bouton « Réinitialiser » apparaît.
export const ActiveFilters: Story = {
  name: "Filtres actifs",
  args: {
    values: { search: "Aminata", status: "new", unread: true },
  },
  render: (args) => <FilterBarDemo {...args} />,
};

// Une liste peut ne proposer que la recherche.
export const SearchOnly: Story = {
  name: "Recherche seule",
  args: {
    fields: [
      {
        type: "search",
        key: "search",
        label: "Rechercher un abonné",
        placeholder: "Rechercher une adresse…",
      },
    ],
  },
  render: (args) => <FilterBarDemo {...args} />,
};
