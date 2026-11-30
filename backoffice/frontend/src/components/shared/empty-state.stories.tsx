
import type { Meta, StoryObj } from "@storybook/react-vite";
import { EmptyState } from "@/components/shared/ui-kit";
import { Button } from "@/components/shared/ui-kit";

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
  args: {
    title: "Aucun résultat",
  },
};

export const WithDescription: Story = {
  args: {
    title: "Aucun contenu disponible",
    description: "Les contenus que vous ajouterez apparaîtront ici.",
  },
};

export const WithAction: Story = {
  args: {
    title: "Aucun contenu",
    action: <Button>Ajouter un contenu</Button>,
  },
};

export const Complete: Story = {
  args: {
    title: "Aucune notification",
    description: "Vous n'avez pas encore reçu de notification.",
    action: <Button>Actualiser</Button>,
  },
};

export const NoSearchResults: Story = {
  args: {
    title: "Aucun résultat trouvé",
    description:
      "Essayez de modifier vos critères de recherche pour trouver ce que vous cherchez.",
    action: <Button variant="outline">Réinitialiser les filtres</Button>,
  },
};
