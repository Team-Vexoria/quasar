import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { sql } from "drizzle-orm";
import * as schema from "./schema";

export type ProvenaDb = PgliteDatabase<typeof schema> | NodePgDatabase<typeof schema>;

type GlobalDbState = {
  pglite?: PGlite;
  pgPool?: Pool;
  db?: ProvenaDb;
  migrated?: boolean;
  initPromise?: Promise<void>;
};

const g = globalThis as unknown as { __provenaDb?: GlobalDbState };
if (!g.__provenaDb) {
  g.__provenaDb = {};
}

function getMigrationSql(): string {
  const migrationPath = path.resolve(process.cwd(), "src/lib/db/migrations/0001_init.sql");
  return fs.readFileSync(migrationPath, "utf8");
}

async function initDb(): Promise<ProvenaDb> {
  const state = g.__provenaDb!;
  if (state.db && state.migrated) {
    return state.db;
  }

  if (!state.initPromise) {
    state.initPromise = (async () => {
      const databaseUrl = process.env.DATABASE_URL;
      if (databaseUrl) {
        const pool = new Pool({ connectionString: databaseUrl });
        state.pgPool = pool;
        const db = drizzlePg(pool, { schema });
        state.db = db;
        await pool.query(getMigrationSql());
        state.migrated = true;
      } else {
        const dataDir =
          process.env.PGLITE_DATA_DIR ||
          (process.env.VITEST ? "memory://" : path.resolve(process.cwd(), ".provena-pgdata"));
        const pglite = new PGlite(dataDir);
        await pglite.waitReady;
        state.pglite = pglite;
        await pglite.exec(getMigrationSql());
        state.db = drizzlePglite(pglite, { schema });
        state.migrated = true;
      }
    })();
  }

  await state.initPromise;
  return state.db!;
}

export async function getSystemDb(): Promise<ProvenaDb> {
  return initDb();
}

export async function withTenant<T>(
  tenantId: string,
  userRole: string,
  fn: (tx: ProvenaDb) => Promise<T>
): Promise<T> {
  const db = await initDb();
  return db.transaction(async (tx) => {
    await tx.execute(sql`SET LOCAL ROLE provena_app`);
    await tx.execute(sql`SELECT set_config('app.tenant_id', ${tenantId}, true)`);
    await tx.execute(sql`SELECT set_config('app.user_role', ${userRole}, true)`);
    return fn(tx as unknown as ProvenaDb);
  });
}

export async function closeDb(): Promise<void> {
  const state = g.__provenaDb;
  if (!state) return;
  if (state.pglite) {
    await state.pglite.close();
  }
  if (state.pgPool) {
    await state.pgPool.end();
  }
  g.__provenaDb = {};
}
