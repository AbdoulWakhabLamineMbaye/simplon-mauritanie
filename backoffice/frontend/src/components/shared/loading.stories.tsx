import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Loading } from "@/components/shared/ui-kit";
const meta = {
  title: "UI/Loading",
  component: Loading,
  tags: ["autodocs"],
  argTypes: {
    label: {
      control: "text",
      description: "Message affiché pendant le chargement.",
    },
  },
} satisfies Meta<typeof Loading>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  name: "Libellé par défaut",
};
export const CustomLabel: Story = {
  name: "Libellé personnalisé",
  args: {
    label: "Chargement des données...",
  },
};
export const ShortLabel: Story = {
  name: "Libellé court",
  args: {
    label: "Veuillez patienter...",
  },
};
