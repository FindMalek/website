import { fileURLToPath } from "node:url"

import { defineConfig } from "vitest/config"

const root = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// "content-collections" is generated: run `pnpm content` first.
export default defineConfig({
  resolve: {
    alias: {
      "@": root("./"),
      "content-collections": root("./actions/.content-collections/generated"),
    },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
})
