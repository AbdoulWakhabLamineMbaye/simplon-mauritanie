import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { ConfirmButton } from "@/components/shared/ui-kit";
import { fn } from "storybook/test";

const meta = {
  title: "UI/ConfirmButton",
  component: ConfirmButton,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  args: {
    onConfirm: fn(),
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["destructive", "outline", "ghost"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "icon"],
    },
  },
} satisfies Meta<typeof ConfirmButton>;

export default meta;

type Story = StoryObj<typeof meta>;

// Confirmation de suppression
export const Delete: Story = {
  name: "Confirmation de suppression",
  args: {
    title: "Supprimer cet article ?",
    description: "Cette action est irréversible. Voulez-vous vraiment supprimer cet article ?",
    confirmLabel: "Supprimer",
    children: "Supprimer",
    variant: "destructive",
  },
};

// Confirmation de publication
export const Publish: Story = {
  name: "Confirmation de publication",
  args: {
    title: "Publier cet article ?",
    description: "Cet article sera visible par les visiteurs de votre site.",
    confirmLabel: "Publier",
    children: "Publier",
    variant: "outline",
  },
};

// Bouton discret
export const Ghost: Story = {
  name: "Variante discrète",
  args: {
    title: "Archiver cet élément ?",
    description: "Cet élément sera déplacé vers les archives.",
    confirmLabel: "Archiver",
    children: "Archiver",
    variant: "ghost",
  },
};

// Taille normale
export const DefaultSize: Story = {
  name: "Taille normale",
  args: {
    title: "Confirmer l'action",
    description: "Voulez-vous continuer ?",
    confirmLabel: "Confirmer",
    children: "Continuer",
    size: "default",
    variant: "outline",
  },
};
