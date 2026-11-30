
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatTile } from "@/components/shared/ui-kit";
import {
  Users,
  FileText,
  Eye,
  TrendingUp,
} from "lucide-react";

const meta = {
  title: "UI/StatTile",
  component: StatTile,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof StatTile>;

export default meta;

type Story = StoryObj<typeof meta>;

// Carte statistique simple
export const Simple: Story = {
  args: {
    label: "Utilisateurs",
    value: 1250,
  },
};

// Avec une icône
export const WithIcon: Story = {
  args: {
    label: "Utilisateurs",
    value: 1250,
    Icon: Users,
  },
};

// Avec une information complémentaire
export const WithDetail: Story = {
  args: {
    label: "Articles publiés",
    value: 48,
    detail: "12 publiés ce mois-ci",
    Icon: FileText,
  },
};

// Avec une grande valeur
export const LargeValue: Story = {
  args: {
    label: "Visites totales",
    value: "125 450",
    detail: "Depuis le lancement de la plateforme",
    Icon: Eye,
  },
};

// Avec une évolution
export const WithTrend: Story = {
  args: {
    label: "Croissance mensuelle",
    value: "24%",
    detail: "+8% par rapport au mois dernier",
    Icon: TrendingUp,
  },
};

// Sans icône ni détail
export const Minimal: Story = {
  args: {
    label: "Soumissions en attente",
    value: 18,
  },
};

// Plusieurs cartes sur un dashboard
export const DashboardOverview: Story = {
  render: () => (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile
        label="Utilisateurs"
        value={1250}
        detail="Comptes enregistrés"
        Icon={Users}
      />

      <StatTile
        label="Articles publiés"
        value={48}
        detail="12 ce mois-ci"
        Icon={FileText}
      />

      <StatTile
        label="Visites"
        value="125 450"
        detail="Visites totales"
        Icon={Eye}
      />

      <StatTile
        label="Croissance"
        value="24%"
        detail="+8% ce mois-ci"
        Icon={TrendingUp}
      />
    </div>
  ),
  args: {
    label: "Aperçu",
    value: 0,
  },
};
