import { stagePublicFiles } from "./public-data.mjs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  publicDir: stagePublicFiles(),
  build: { outDir: "../../dist", emptyOutDir: true },
  base: "./",
});
