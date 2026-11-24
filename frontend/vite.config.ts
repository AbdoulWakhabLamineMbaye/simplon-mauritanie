import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

export default defineConfig({
  // Nitro produit un serveur Node autonome (.output/server/index.mjs) pour la production.
  plugins: [
    tanstackStart({ server: { entry: "server" } }),
    nitro({ preset: "node-server" }),
    react(),
    tailwindcss(),
  ],
  resolve: { tsconfigPaths: true },
  server: { port: 5173, strictPort: true },
});
