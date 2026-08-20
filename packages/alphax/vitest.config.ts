import path from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    setupFiles: ["tests/setupAlphaBaseHttpDouble.ts"],
    env: {
      MARKET_DATA_PROVIDER: "fixture",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      "@alpha/alphabase": path.resolve(__dirname, "../alphabase/src"),
    },
  },
});
