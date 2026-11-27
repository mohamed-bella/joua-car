import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

type Database = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as typeof globalThis & {
  jouaSql?: ReturnType<typeof postgres>;
  jouaDb?: Database;
};

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb(): Database {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured.");

  if (!globalForDb.jouaSql) {
    globalForDb.jouaSql = postgres(connectionString, {
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
    });
  }

  if (!globalForDb.jouaDb) globalForDb.jouaDb = drizzle(globalForDb.jouaSql, { schema });
  return globalForDb.jouaDb;
}

export async function closeDb() {
  await globalForDb.jouaSql?.end();
  globalForDb.jouaSql = undefined;
  globalForDb.jouaDb = undefined;
}
