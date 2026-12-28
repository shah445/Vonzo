import "server-only";
import { PrismaClient } from "@/generated/prisma/client";
import { createDatabaseAdapter } from "./db-adapter";

// One client per process. In development the module is re-evaluated on every
// hot reload, so the instance is parked on globalThis to avoid piling up
// connections.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter: createDatabaseAdapter() });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
