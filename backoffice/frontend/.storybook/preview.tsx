
import { createElement, useEffect } from "react";
import type { Preview } from "@storybook/tanstack-react";

import "../src/styles.css";

const preview: Preview = {
  initialGlobals: {
    theme: "light",
  },

  globalTypes: {
    theme: {
      name: "Thème",
      description: "Basculer entre le thème clair et sombre",
      toolbar: {
        icon: "circlehollow",
        items: [
          { value: "light", title: "Clair" },
          { value: "dark", title: "Sombre" },
        ],
        dynamicTitle: true,
      },
    },
  },

  decorators: [
    (Story, context) => {
      const isDark = context.globals.theme === "dark";

      useEffect(() => {
        document.documentElement.classList.toggle("dark", isDark);
      }, [isDark]);

      return createElement(Story);
    },
  ],
};

export default preview;
