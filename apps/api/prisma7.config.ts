import { existsSync } from "node:fs";

import { defineConfig } from "prisma/config";

// Local development reads the root .env. CI and containers provide real
// environment variables, which always take precedence.
if (existsSync("../../.env")) {
  process.loadEnvFile("../../.env");
}

export default defineConfig({
  schema: "src/shared/database/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
