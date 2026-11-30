
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/shared/ui-kit"
import { Plus, Trash2, Download, Settings } from "lucide-react";
import { Link } from "@tanstack/react-router";

const meta = {
  title: "UI/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "secondary",
        "destructive",
        "outline",
        "ghost",
        "link",
      ],
    },
    size: {
      control: "select",
      options: ["default", "sm", "lg", "icon"],
    },
    disabled: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

// Bouton par défaut
export const Default: Story = {
  args: {
    children: "Enregistrer",
    variant: "default",
    size: "default",
  },
};

// Variantes disponibles
export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="default">Default</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
    </div>
  ),
};

// Tailles disponibles
export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Small</Button>
      <Button size="default">Default</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

// Boutons désactivés
export const Disabled: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button disabled>Default</Button>
      <Button variant="outline" disabled>
        Outline
      </Button>
      <Button variant="destructive" disabled>
        Destructive
      </Button>
    </div>
  ),
};

// Boutons avec icônes
export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>
        <Plus />
        Ajouter
      </Button>

      <Button variant="destructive">
        <Trash2 />
        Supprimer
      </Button>

      <Button variant="outline">
        <Download />
        Télécharger
      </Button>

      <Button variant="secondary">
        <Settings />
        Paramètres
      </Button>
    </div>
  ),
};

// Bouton icône seul
export const IconOnly: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Button size="icon" aria-label="Paramètres">
        <Settings />
      </Button>

      <Button size="icon" variant="outline" aria-label="Ajouter">
        <Plus />
      </Button>
    </div>
  ),
};

// Utilisation de asChild
export const AsChild: Story = {
  render: () => (
    <Button asChild>
      <a href="https://example.com" target="_blank" rel="noreferrer">
        Visiter le site
      </a>
    </Button>
  ),
};
