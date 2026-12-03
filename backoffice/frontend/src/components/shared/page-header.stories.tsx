import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { PageHeader } from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";

const meta = {
  title: "UI/PageHeader",
  component: PageHeader,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof PageHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

// Titre uniquement
export const Simple: Story = {
  name: "Titre uniquement",
  args: {
    title: "Tableau de bord",
  },
};

// Titre avec description
export const WithDescription: Story = {
  name: "Titre avec description",
  args: {
    title: "Gestion des contenus",
    description: "Consultez et gérez les contenus publiés sur votre plateforme.",
  },
};

// Titre avec actions
export const WithActions: Story = {
  name: "Titre avec actions",
  args: {
    title: "Gestion des utilisateurs",
    description: "Gérez les comptes et les permissions des utilisateurs.",
    actions: (
      <>
        <Button variant="outline">Exporter</Button>
        <Button>Ajouter un utilisateur</Button>
      </>
    ),
  },
};

// Titre avec une description longue et plusieurs actions
export const Complete: Story = {
  name: "En-tête complet",
  args: {
    title: "Gestion des soumissions",
    description:
      "Retrouvez toutes les soumissions reçues, suivez leur état de traitement et gérez leur publication.",
    actions: (
      <>
        <Button variant="outline">Exporter</Button>
        <Button variant="outline">Filtrer</Button>
        <Button>Nouvelle soumission</Button>
      </>
    ),
  },
};
