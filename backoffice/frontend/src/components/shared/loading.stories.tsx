import { Meta, StoryObj } from "@storybook/tanstack-react";
import { Loading } from "./ui-kit";

const meta = {
  title: "Partagé/Chargement",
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

export const Default: Story = {};

export const CustomLabel: Story = {
  args: {
    label: "Chargement des données...",
  },
};

export const ShortLabel: Story = {
  args: {
    label: "Veuillez patienter...",
  },
};
