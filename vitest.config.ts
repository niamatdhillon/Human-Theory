import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      // `server-only` throws outside a React Server Components bundle.
      "server-only": path.resolve(import.meta.dirname, "tests/empty.ts"),
    },
  },
  test: { include: ["tests/{unit,db}/**/*.test.ts"], testTimeout: 30_000, hookTimeout: 60_000 },
});
