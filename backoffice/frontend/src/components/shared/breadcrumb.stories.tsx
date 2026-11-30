
import type { Meta, StoryObj } from "@storybook/react-vite";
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

// Un seul niveau après l'accueil
export const Simple: Story = {
  args: {
    items: [{ label: "Tableau de bord" }],
  },
};

// Plusieurs niveaux de navigation
export const MultipleLevels: Story = {
  args: {
    items: [
      { label: "Contenus", href: "/" },
      { label: "Presse", href: "/" },
      { label: "Articles" },
    ],
  },
};

// Certains éléments ne sont pas cliquables
export const WithoutLinks: Story = {
  args: {
    items: [
      { label: "Administration" },
      { label: "Utilisateurs" },
      { label: "Profil" },
    ],
  },
};

// Cas avec un seul élément
export const SingleItem: Story = {
  args: {
    items: [{ label: "Paramètres" }],
  },
};

// Aucun élément après l'accueil
export const Empty: Story = {
  args: {
    items: [],
  },
};
