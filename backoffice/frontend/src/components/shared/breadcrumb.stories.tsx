import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { linkOptions } from "@tanstack/react-router";
import { Breadcrumb } from "./breadcrumb";

const meta = {
  title: "UI/Breadcrumb",
  component: Breadcrumb,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;

type Story = StoryObj<typeof meta>;

// Modification d'une formation
export const EditTraining: Story = {
  name: "Modification d'une formation",
  args: {
    items: [
      {
        label: "Formations",
        link: linkOptions({ to: "/contenus/$collection", params: { collection: "formations" } }),
      },
      { label: "Modifier « Développeur web »" },
    ],
  },
};

// Section d'une page
export const EditSection: Story = {
  name: "Section d'une page",
  args: {
    items: [
      { label: "Pages", link: linkOptions({ to: "/pages" }) },
      { label: "Accueil" },
      { label: "Bannière" },
    ],
  },
};

// Détail d'une demande
export const SubmissionDetail: Story = {
  name: "Détail d'une demande",
  args: {
    items: [
      { label: "Boîte de réception", link: linkOptions({ to: "/demandes" }) },
      { label: "Demande de Fatimata Ba" },
    ],
  },
};

// Aucun élément après l'accueil
export const Empty: Story = {
  name: "Sans élément",
  args: {
    items: [],
  },
};
