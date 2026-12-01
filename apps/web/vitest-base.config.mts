import { defineConfig } from "vitest/config";

// Loaded by `ng test` through the "runnerConfig" option in angular.json.
export default defineConfig({
  test: {
    coverage: {
      thresholds: { lines: 80, functions: 80, statements: 80, branches: 80 },
    },
  },
});
