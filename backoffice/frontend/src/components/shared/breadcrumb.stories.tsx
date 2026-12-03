import type { Meta, StoryObj } from "@storybook/tanstack-react";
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

// Un seul niveau de navigation
export const Simple: Story = {
  name: "Navigation simple",
  args: {
    items: [{ label: "Tableau de bord" }],
  },
};

// Plusieurs niveaux de navigation
export const MultipleLevels: Story = {
  name: "Plusieurs niveaux",
  args: {
    items: [
      { label: "Contenus", href: "/contenus" },
      { label: "Presse", href: "/contenus/presse" },
      { label: "Articles" },
    ],
  },
};

// Écran de modification d'une formation
export const EditFormation: Story = {
  name: "Modification d'une formation",
  args: {
    items: [
      { label: "Formations", href: "/contenus/formations" },
      { label: "Modifier « Développeur web »" },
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
