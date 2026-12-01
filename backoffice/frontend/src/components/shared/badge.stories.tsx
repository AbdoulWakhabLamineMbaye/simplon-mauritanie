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
  args: {
    children: "Statut",
    tone: "neutral",
  },
};

export const Positive: Story = {
  args: {
    children: "Publié",
    tone: "positive",
  },
};

export const Pending: Story = {
  args: {
    children: "En attente",
    tone: "pending",
  },
};

export const Accent: Story = {
  args: {
    children: "À la une",
    tone: "accent",
  },
};

export const AllTones: Story = {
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
