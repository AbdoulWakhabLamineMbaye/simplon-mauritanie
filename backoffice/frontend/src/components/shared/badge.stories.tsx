import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Badge } from "@/components/shared/ui-kit";

const meta = {
  title: "UI/Badge",
  component: Badge,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  argTypes: {
    tone: {
      control: "select",
      options: ["positive", "pending", "accent", "neutral"],
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "Par défaut",
  args: {
    children: "Statut",
    tone: "neutral",
  },
};

export const Positive: Story = {
  name: "Positif",
  args: {
    children: "Publié",
    tone: "positive",
  },
};

export const Pending: Story = {
  name: "En attente",
  args: {
    children: "En attente",
    tone: "pending",
  },
};

export const Accent: Story = {
  name: "Accent",
  args: {
    children: "À la une",
    tone: "accent",
  },
};

export const AllTones: Story = {
  name: "Toutes les variantes",
  args: {
    children: "Aperçu des statuts",
  },
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Badge tone="positive">Publié</Badge>
      <Badge tone="pending">En attente</Badge>
      <Badge tone="accent">À la une</Badge>
      <Badge tone="neutral">Brouillon</Badge>
    </div>
  ),
};
