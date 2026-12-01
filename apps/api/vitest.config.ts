import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: "./",
    include: ["tests/unit/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      // Generated code and pure wiring (bootstrap and module definitions) hold no logic to test.
      exclude: ["src/generated/**", "src/main.ts", "src/**/*.module.ts"],
      // Branches are not enforced: the decorator metadata TypeScript emits for every injected
      // constructor adds branches that no test can reach, which makes the number meaningless.
      thresholds: { lines: 80, functions: 80, statements: 80 },
    },
  },
});
