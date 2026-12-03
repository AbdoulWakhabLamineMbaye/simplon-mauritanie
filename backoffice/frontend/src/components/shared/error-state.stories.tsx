import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { fn } from "storybook/test";
import { ErrorState } from "@/components/shared/ui-kit";
const meta = {
  title: "UI/ErrorState",
  component: ErrorState,
  tags: ["autodocs"],
  argTypes: {
    message: {
      control: "text",
      description: "Message d'erreur affiché à l'utilisateur.",
    },
    onRetry: {
      description: "Action exécutée lors du clic sur Réessayer.",
    },
  },
} satisfies Meta<typeof ErrorState>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  name: "Sans bouton Réessayer",
  args: {
    message: "Une erreur est survenue. Veuillez réessayer.",
  },
};
export const WithRetry: Story = {
  name: "Avec bouton Réessayer",
  args: {
    message: "Impossible de charger les données.",
    onRetry: fn(),
  },
};
export const NetworkError: Story = {
  name: "Erreur réseau",
  args: {
    message: "Impossible de contacter le serveur. Vérifiez votre connexion.",
    onRetry: fn(),
  },
};
export const LongMessage: Story = {
  name: "Message long",
  args: {
    message:
      "Une erreur inattendue est survenue lors du chargement des données. Veuillez réessayer ultérieurement ou contacter l'administrateur si le problème persiste.",
    onRetry: fn(),
  },
};
