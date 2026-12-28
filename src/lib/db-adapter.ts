import type { SqlDriverAdapterFactory } from "@prisma/driver-adapter-utils";

// Shared by the app (src/lib/db.ts) and the seed script, so both always talk
// to the same database in the same way.

/**
 * Picks the database driver from DATABASE_URL:
 *
 *   file:./prisma/dev.db     A SQLite file on this machine. Development.
 *   libsql://… or https://…  A hosted libSQL database such as Turso, for
 *                            hosts with no writable disk (Vercel). Its token
 *                            goes in DATABASE_AUTH_TOKEN.
 *
 * Each driver is loaded on first use, so a deployment never loads the local
 * file driver and development never loads the hosted one.
 */
export function createDatabaseAdapter(): SqlDriverAdapterFactory {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
  }
  const authToken = process.env.DATABASE_AUTH_TOKEN || undefined;
  const local = url.startsWith("file:");

  return {
    provider: "sqlite",
    adapterName: local
      ? "@prisma/adapter-better-sqlite3"
      : "@prisma/adapter-libsql",
    async connect() {
      if (local) {
        const { PrismaBetterSqlite3 } =
          await import("@prisma/adapter-better-sqlite3");
        return new PrismaBetterSqlite3({ url }).connect();
      }
      const { PrismaLibSql } = await import("@prisma/adapter-libsql");
      return new PrismaLibSql({ url, authToken }).connect();
    },
  };
}
