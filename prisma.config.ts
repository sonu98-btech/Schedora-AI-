import "dotenv/config";
import { defineConfig } from "prisma/config";
import { databaseUrl } from "./src/lib/db-url";

// Prisma client generation does not connect to the database. Allow it to run
// during a container build before runtime secrets are injected, while keeping
// migrations and application startup strict about the real database URL.
const url = (() => {
  try {
    return databaseUrl();
  } catch (error) {
    if (process.argv.includes("generate")) return "mysql://build:build@localhost:3306/build";
    throw error;
  }
})();
process.env.DATABASE_URL = url;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url },
});
