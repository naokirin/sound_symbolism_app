import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [svelte()],
  base: "/sound_symbolism/",
  build: {
    outDir: "dist"
  },
  publicDir: "public"
});
