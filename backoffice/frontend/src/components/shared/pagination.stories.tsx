import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { fn } from "storybook/test";

import { Pagination } from "./pagination";

const meta = {
  title: "UI/Pagination",
  component: Pagination,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  args: {
    onPageChange: fn(),
    currentPage: 1,
    totalPages: 5,
  },
  argTypes: {
    currentPage: {
      control: { type: "number", min: 1 },
    },
    totalPages: {
      control: { type: "number", min: 0 },
    },
    onPageChange: {
      control: false,
    },
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

// Configuration par défaut : première page sur cinq
export const Default: Story = {
  name: "Par défaut",
};

export const MiddlePage: Story = {
  name: "Page intermédiaire",
  args: {
    currentPage: 3,
  },
};

// Dernière page
export const LastPage: Story = {
  name: "Dernière page",
  args: {
    currentPage: 5,
  },
};

// Pagination avec deux pages
export const TwoPages: Story = {
  name: "Deux pages",
  args: {
    totalPages: 2,
  },
};

// Une seule page
export const SinglePage: Story = {
  name: "Page unique",
  args: {
    totalPages: 1,
  },
};
