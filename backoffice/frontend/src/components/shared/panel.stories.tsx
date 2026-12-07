import type { Meta, StoryObj } from "@storybook/react-vite";
import { Panel } from "@/components/shared/ui-kit";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/shared/ui-kit";

const meta = {
  title: "UI/Panel",
  component: Panel,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof Panel>;

export default meta;

type Story = StoryObj<typeof meta>;

// Panel avec contenu uniquement
export const Simple: Story = {
  name: "Panneau simple",
  args: {
    children: <p className="text-sm text-muted-foreground">Voici le contenu de ce panneau.</p>,
  },
};

// Panel avec titre
export const WithTitle: Story = {
  name: "Panneau avec titre",
  args: {
    title: "Informations générales",
    children: (
      <p className="text-sm text-muted-foreground">Retrouvez ici les informations principales.</p>
    ),
  },
};

// Panel avec titre et actions
export const WithActions: Story = {
  name: "Panneau avec actions",
  args: {
    title: "Gestion des utilisateurs",
    actions: <Button size="sm">Ajouter</Button>,
    children: (
      <p className="text-sm text-muted-foreground">Gérez les utilisateurs de votre plateforme.</p>
    ),
  },
};

// Panel avec actions sans titre
export const WithoutTitle: Story = {
  name: "Panneau sans titre",
  args: {
    actions: <Button size="sm">Voir tout</Button>,
    children: (
      <p className="text-sm text-muted-foreground">
        Ce panneau possède des actions, mais aucun titre.
      </p>
    ),
  },
};

// Panel avec contenu plus riche
export const WithRichContent: Story = {
  name: "Panneau avec contenu détaillé",
  args: {
    title: "État des publications",
    actions: (
      <Button variant="outline" size="sm">
        Consulter
      </Button>
    ),
    children: (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm">Articles publiés</span>
          <Badge tone="positive">24 publiés</Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm">Articles en brouillon</span>
          <Badge tone="neutral">8 brouillons</Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm">Articles supprimés</span>
          <Badge tone="pending">2 supprimés</Badge>
        </div>
      </div>
    ),
  },
};
