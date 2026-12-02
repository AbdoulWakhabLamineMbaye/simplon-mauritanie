import { Meta, StoryObj } from "@storybook/tanstack-react";
import { ErrorState } from "./ui-kit";

const meta = {
  title: "Partagé/ÉtatErreur",
  component: ErrorState,
  tags: ["autodocs"],
  argTypes: {
    message: {
      control: "text",
      description: "Message d'erreur affiché à l'utilisateur.",
    },
    onRetry: {
      action: "retry",
      description: "Action exécutée lors du clic sur Réessayer.",
    },
  },
} satisfies Meta<typeof ErrorState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    message: "Une erreur est survenue. Veuillez réessayer.",
  },
};

export const WithRetry: Story = {
  args: {
    message: "Impossible de charger les données.",
    onRetry: () => console.log("Nouvelle tentative"),
  },
};

export const NetworkError: Story = {
  args: {
    message: "Impossible de contacter le serveur. Vérifiez votre connexion.",
    onRetry: () => console.log("Nouvelle tentative"),
  },
};

export const LongMessage: Story = {
  args: {
    message:
      "Une erreur inattendue est survenue lors du chargement des données. Veuillez réessayer ultérieurement ou contacter l'administrateur si le problème persiste.",
    onRetry: () => console.log("Nouvelle tentative"),
  },
};
