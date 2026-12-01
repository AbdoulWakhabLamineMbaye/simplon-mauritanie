import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { PublicationBadge } from "@/components/shared/ui-kit";

const meta = {
  title: "UI/PublicationBadge",
  component: PublicationBadge,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  argTypes: {
    status: {
      control: "select",
      options: ["published", "draft", null],
    },
  },
} satisfies Meta<typeof PublicationBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Published: Story = {
  args: {
    status: "published",
  },
};

export const Draft: Story = {
  args: {
    status: "draft",
  },
};

export const NeverEntered: Story = {
  args: {
    status: null,
  },
};
