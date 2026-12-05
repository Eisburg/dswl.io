import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { watchListsPlugin } from "./lists-plugin.ts"

const rootDir = dirname(fileURLToPath(import.meta.url))
const listsDir = resolve(rootDir, "lists")
const srcDir = resolve(rootDir, "src")

// https://vite.dev/config/
export default defineConfig({
  // Custom domain (dswl.io) is served from the site root on GitHub Pages.
  base: "/",
  plugins: [react(), tailwindcss(), watchListsPlugin(listsDir)],
  resolve: {
    alias: [
      {
        find: /^@\//,
        replacement: `${srcDir}/`,
      },
    ],
  },
})

