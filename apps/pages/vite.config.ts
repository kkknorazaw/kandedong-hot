import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const root = path.resolve(import.meta.dirname, "../..");

export default defineConfig({
  base: "./",
  plugins: [tailwindcss()],
  resolve: {
    alias: {
      "@aihot/site": path.join(root, "site/site.ts"),
      "@aihot/industry/taxonomy": path.join(root, "industry/taxonomy.ts"),
      "@aihot/industry/topics": path.join(root, "industry/topics.json"),
      "@aihot/industry/sources": path.join(root, "industry/sources.json"),
    },
  },
  server: {
    fs: { allow: [root] },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
