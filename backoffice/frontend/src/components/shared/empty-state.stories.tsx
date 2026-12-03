import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { EmptyState } from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";

const meta = {
  title: "UI/EmptyState",
  component: EmptyState,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  argTypes: {
    title: {
      control: "text",
    },
    description: {
      control: "text",
    },
    action: {
      control: false,
    },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "État vide par défaut",
  args: {
    title: "Aucun résultat",
  },
};

export const WithDescription: Story = {
  name: "Avec description",
  args: {
    title: "Aucun contenu disponible",
    description: "Les contenus que vous ajouterez apparaîtront ici.",
  },
};

export const WithAction: Story = {
  name: "Avec action",
  args: {
    title: "Aucun contenu",
    action: <Button>Ajouter un contenu</Button>,
  },
};

export const Complete: Story = {
  name: "État vide complet",
  args: {
    title: "Aucune notification",
    description: "Vous n'avez pas encore reçu de notification.",
    action: <Button>Actualiser</Button>,
  },
};

export const NoSearchResults: Story = {
  name: "Aucun résultat de recherche",
  args: {
    title: "Aucun résultat trouvé",
    description: "Essayez de modifier vos critères de recherche pour trouver ce que vous cherchez.",
    action: <Button variant="outline">Réinitialiser les filtres</Button>,
  },
};
