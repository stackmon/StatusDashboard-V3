import path from "path";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: "./test/vitest.setup.ts",
    alias: {
      "~": path.resolve(import.meta.dirname, "./src"),
    },
    // Only the SD_ variables the app reads; an empty prefix would hand every
    // ambient variable on the machine to the test process.
    env: loadEnv("test", process.cwd(), "SD_"),
  },
});
