import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // The fallback lets `npm install` generate the client on a fresh checkout,
    // before .env exists. It matches the value in .env.example.
    url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  },
});
