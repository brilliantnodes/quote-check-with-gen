import { defineConfig } from "vite";
// Static site, built into ../docs for GitHub Pages.
export default defineConfig({ base: "./", build: { outDir: "../docs", emptyOutDir: true, target: "es2022" } });
