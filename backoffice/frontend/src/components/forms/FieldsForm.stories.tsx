import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { fn } from "storybook/test";

import { FieldsForm } from "@/components/forms/FieldsForm";
import { emptyValues, type FormField, type FormValues } from "@/lib/fields";

function InteractiveFieldsForm({
  fields,
  compact = false,
  onChange,
}: {
  fields: FormField[];
  compact?: boolean | undefined;
  onChange: (values: FormValues) => void;
}) {
  const [values, setValues] = useState<FormValues>(() => emptyValues(fields));

  const handleChange = (newValues: FormValues) => {
    setValues(newValues);
    onChange(newValues);
  };

  return (
    <div className="max-w-3xl">
      <FieldsForm fields={fields} values={values} onChange={handleChange} compact={compact} />

      <div className="mt-6 rounded-lg border bg-muted/30 p-4">
        <p className="mb-2 text-sm font-bold">Valeurs du formulaire</p>
        <pre className="overflow-auto text-xs">{JSON.stringify(values, null, 2)}</pre>
      </div>
    </div>
  );
}

const meta = {
  title: "Forms/FieldsForm",
  component: FieldsForm,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof FieldsForm>;

export default meta;

type Story = StoryObj<typeof meta>;

const basicFields: FormField[] = [
  {
    name: "title",
    label: "Titre",
    type: "text",
    required: true,
    max: 100,
    help: "Saisissez un titre de 100 caractères maximum.",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    rows: 4,
    max: 500,
  },
  {
    name: "website",
    label: "Site web",
    type: "url",
  },
  {
    name: "duration",
    label: "Durée (en heures)",
    type: "number",
    min: 1,
    max: 100,
  },
  {
    name: "featured",
    label: "Mettre en avant",
    type: "boolean",
  },
];

const dateFields: FormField[] = [
  {
    name: "startDate",
    label: "Date de début",
    type: "date",
    required: true,
  },
  {
    name: "publicationDate",
    label: "Date et heure de publication",
    type: "datetime",
  },
];

const selectionFields: FormField[] = [
  {
    name: "status",
    label: "Statut",
    type: "select",
    required: true,
    options: [
      { value: "draft", label: "Brouillon" },
      { value: "published", label: "Publié" },
      { value: "archived", label: "Archivé" },
    ],
  },
  {
    name: "icon",
    label: "Icône",
    type: "icon",
  },
];

const mediaFields: FormField[] = [
  {
    name: "cover",
    label: "Image de couverture",
    type: "image",
    help: "Sélectionnez une image de couverture.",
  },
  {
    name: "document",
    label: "Document PDF",
    type: "document",
  },
  {
    name: "video",
    label: "Vidéo",
    type: "video",
  },
  {
    name: "gallery",
    label: "Galerie d'images",
    type: "images",
    max: 8,
  },
];

const structuredFields: FormField[] = [
  {
    name: "tags",
    label: "Mots-clés",
    type: "strings",
    max: 10,
    help: "Ajoutez plusieurs mots-clés.",
  },
  {
    name: "content",
    label: "Corps de l'article",
    type: "richtext",
  },
];

const listFields: FormField[] = [
  {
    name: "steps",
    label: "Étapes",
    type: "list",
    itemLabel: "Étape",
    max: 5,
    fields: [
      {
        name: "title",
        label: "Titre de l'étape",
        type: "text",
        required: true,
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        rows: 3,
      },
    ],
  },
];

export const BasicFields: Story = {
  name: "Champs de base",
  args: {
    fields: basicFields,
    values: {},
    onChange: fn(),
  },
  render: ({ fields, compact, onChange }) => (
    <InteractiveFieldsForm fields={fields} compact={compact} onChange={onChange} />
  ),
};

export const DateFields: Story = {
  name: "Dates",
  args: {
    fields: dateFields,
    values: {},
    onChange: fn(),
  },
  render: ({ fields, compact, onChange }) => (
    <InteractiveFieldsForm fields={fields} compact={compact} onChange={onChange} />
  ),
};

export const SelectionFields: Story = {
  name: "Choix dans une liste",
  args: {
    fields: selectionFields,
    values: {},
    onChange: fn(),
  },
  render: ({ fields, compact, onChange }) => (
    <InteractiveFieldsForm fields={fields} compact={compact} onChange={onChange} />
  ),
};

export const MediaFields: Story = {
  name: "Images, documents et vidéos",
  args: {
    fields: mediaFields,
    values: {},
    onChange: fn(),
  },
  render: ({ fields, compact, onChange }) => (
    <InteractiveFieldsForm fields={fields} compact={compact} onChange={onChange} />
  ),
};

export const StructuredFields: Story = {
  name: "Liste de textes et article",
  args: {
    fields: structuredFields,
    values: {},
    onChange: fn(),
  },
  render: ({ fields, compact, onChange }) => (
    <InteractiveFieldsForm fields={fields} compact={compact} onChange={onChange} />
  ),
};

export const ListFields: Story = {
  name: "Liste d'éléments",
  args: {
    fields: listFields,
    values: {},
    onChange: fn(),
  },
  render: ({ fields, compact, onChange }) => (
    <InteractiveFieldsForm fields={fields} compact={compact} onChange={onChange} />
  ),
};

export const CompactLayout: Story = {
  name: "Disposition compacte",
  args: {
    fields: basicFields,
    values: {},
    onChange: fn(),
    compact: true,
  },
  render: ({ fields, compact, onChange }) => (
    <InteractiveFieldsForm fields={fields} compact={compact} onChange={onChange} />
  ),
};
